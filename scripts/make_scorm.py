#!/usr/bin/env python3
"""Builds a SCORM 1.2 package (one SCO per lesson, quiz auto-scored, score reported to the LMS) from apps/desktop/ui/lessons-data.js.
Usage: python3 scripts/make_scorm.py [out.zip]   (needs node). Import the zip into Moodle, Learning Passport or any SCORM 1.2 LMS."""
import json, subprocess, sys, zipfile, html

out = sys.argv[1] if len(sys.argv) > 1 else 'genome-lab-scorm.zip'
js = "global.window={};require('./apps/desktop/ui/lessons-data.js');console.log(JSON.stringify(window.GL_LESSONS))"
lessons = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
e = html.escape

SCORM_JS = '''var api=null;function find(w){for(var i=0;i<9&&w;i++){if(w.API)return w.API;w=w.parent===w?null:w.parent}return null}
function init(){api=find(window)||find(window.opener);if(api)api.LMSInitialize("")}
function report(r,o){if(!api)return;api.LMSSetValue("cmi.core.score.min","0");api.LMSSetValue("cmi.core.score.max",String(o));api.LMSSetValue("cmi.core.score.raw",String(r));
api.LMSSetValue("cmi.core.lesson_status",(o&&r/o>=0.5)?"passed":"completed");api.LMSCommit("")}
window.addEventListener("load",init);window.addEventListener("unload",function(){if(api)api.LMSFinish("")});'''

def page(l):
    mc = [q for q in l['qs'] if 'o' in q]
    parts = ['<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title>' % e(l['title']),
             '<style>body{font:16px/1.5 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:16px}button{font:inherit;margin:3px 0;padding:8px;display:block;width:100%%;text-align:left}.ok{background:#d6f5df}.bad{background:#fde0dd}</style>',
             '<h1>%s</h1><p><small>Genome Lab (Apache-2.0). Syllabus links are at topic level; check your own syllabus. Not medical advice.</small></p><ol>' % e(l['title'])]
    parts += ['<li>%s</li>' % e(s) for s in l['steps']] + ['</ol><h2>Check yourself</h2>']
    for i, q in enumerate(l['qs']):
        parts.append('<fieldset><legend>Question %d</legend><p>%s</p>' % (i + 1, e(q['q'])))
        if 'o' in q:
            for j, o in enumerate(q['o']):
                parts.append('<button data-q="%d" data-o="%d">%s</button>' % (i, j, e(o)))
        else:
            parts.append('<details><summary>Show model answer</summary><p>%s</p><p><b>Marking points:</b> %s</p></details>' % (e(q['model']), e('; '.join(q['points']))))
        parts.append('<p id="f%d"></p></fieldset>' % i)
    parts.append('<p id="score" role="status"></p><script src="scorm.js"></script><script>var Q=%s,done=0,right=0,N=%d;' % (json.dumps([{'a': q.get('a'), 'why': q.get('why', '')} for q in l['qs']]), len(mc)))
    parts.append('document.querySelectorAll("button[data-q]").forEach(function(b){b.onclick=function(){var i=+b.dataset.q,o=+b.dataset.o;if(b.parentNode.dataset.d)return;b.parentNode.dataset.d=1;done++;var ok=o===Q[i].a;if(ok)right++;b.className=ok?"ok":"bad";document.getElementById("f"+i).textContent=(ok?"Correct. ":"Not quite. ")+Q[i].why;if(done===N){document.getElementById("score").textContent="Score: "+right+" of "+N;report(right,N)}}});if(!N)window.addEventListener("load",function(){setTimeout(function(){report(1,1)},500)})</script>')
    return ''.join(parts)

items = ''.join('<item identifier="I-%s" identifierref="R-%s"><title>%s</title></item>' % (l['id'], l['id'], e(l['title'])) for l in lessons)
res = ''.join('<resource identifier="R-%s" type="webcontent" adlcp:scormtype="sco" href="%s.html"><file href="%s.html"/><file href="scorm.js"/></resource>' % (l['id'], l['id'], l['id']) for l in lessons)
manifest = ('<?xml version="1.0" encoding="UTF-8"?><manifest identifier="genome-lab" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" '
            'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">'
            '<metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata><organizations default="ORG"><organization identifier="ORG"><title>Genome Lab lessons</title>%s</organization></organizations><resources>%s</resources></manifest>') % (items, res)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('imsmanifest.xml', manifest); z.writestr('scorm.js', SCORM_JS)
    for l in lessons:
        z.writestr(l['id'] + '.html', page(l))
print(out, len(lessons), 'lessons')
