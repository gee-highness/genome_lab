#!/usr/bin/env python3
"""Merge the Human 379 gene library (built from Ensembl GRCh38 + UniProt by the Phase 1 data job) into
crates/genome-data/data/genes.json. Keeps the original verified genes first, unchanged.
Rules: CDS must be A/C/G/T only, a multiple of 3, start with ATG; the protein is the CDS translation
(identical to UniProt for most genes; 'protein_source' says 'ensembl' where the UniProt canonical isoform differs).
Usage: python3 scripts/merge_gene_library.py path/to/gene_library.json"""
import json, sys
B='TCAG'; AA='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
T={a+b+c:AA[i] for i,(a,b,c) in enumerate((a,b,c) for a in B for b in B for c in B)}
def tr(s):
    o=''
    for i in range(0,len(s)-2,3):
        a=T[s[i:i+3]]
        if a=='*': break
        o+=a
    return o
path='crates/genome-data/data/genes.json'
base=json.load(open(path)); keep={g['symbol'] for g in base['genes']}
lib=json.load(open(sys.argv[1]))
out=[]; skipped=[]
for g in lib['genes']:
    c=g.get('cds') or ''
    if g['symbol'] in keep:
        for b in base['genes']:
            if b['symbol']==g['symbol']: b.update(categories=g['categories'],function=g['function'],diseases=g['diseases'],pdb=g['pdb'],start=g['start'],end=g['end'],strand=g['strand'],exons=g['exons'],sources=g['sources'],protein_name=g['protein_name'])
        continue
    if not c or set(c)-set('ACGT') or len(c)%3 or not c.startswith('ATG') or not g.get('uniprot'): skipped.append(g['symbol']); continue
    p=tr(c); src='uniprot' if p==g['protein'] else 'ensembl'
    out.append({'symbol':g['symbol'],'name':g['name'],'ensembl_gene':g['ensembl_gene'],'ensembl_transcript':g['canonical'],'assembly':lib['assembly'],'chromosome':g['chromosome'],'uniprot':g['uniprot'],'protein':p,'cds':c,
      'protein_source':src,'categories':g['categories'],'protein_name':g['protein_name'],'function':g['function'],'diseases':g['diseases'],'pdb':g['pdb'],'start':g['start'],'end':g['end'],'strand':g['strand'],'exons':g['exons'],'sources':g['sources']})
base['genes']+=out
base['library']={'version':lib['fetched'],'count':len(base['genes']),'categories':lib['categories'],'skipped':skipped}
json.dump(base,open(path,'w'),indent=None,separators=(',',':'))
print(len(base['genes']),'genes; skipped',skipped)
