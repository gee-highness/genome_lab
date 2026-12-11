#!/usr/bin/env python3
"""Build apps/desktop/ui/orthologs.json from Ensembl Compara orthologue downloads (one JSON per gene).
Usage: python3 scripts/make_ortholog_pack.py <dir-with-gene-json>
Each species protein is written as a string with the same length as the human protein ('-' = gap),
using Ensembl's cigar lines (M = residue present, D = gap in that sequence)."""
import json, glob, os, re, sys
SP={'homo_sapiens':('Human','Primates'),'pan_troglodytes':('Chimpanzee','Primates'),'gorilla_gorilla':('Gorilla','Primates'),'pongo_abelii':('Sumatran orangutan','Primates'),'macaca_mulatta':('Rhesus macaque','Primates'),'callithrix_jacchus':('Common marmoset','Primates'),
'mus_musculus':('House mouse','Rodents'),'rattus_norvegicus':('Brown rat','Rodents'),'oryctolagus_cuniculus':('Rabbit','Rabbits'),'canis_lupus_familiaris':('Dog','Carnivores'),'felis_catus':('Cat','Carnivores'),'ailuropoda_melanoleuca':('Giant panda','Carnivores'),
'bos_taurus':('Cow','Hoofed mammals'),'sus_scrofa':('Pig','Hoofed mammals'),'equus_caballus':('Horse','Hoofed mammals'),'ovis_aries':('Sheep','Hoofed mammals'),'physeter_catodon':('Sperm whale','Whales'),'tursiops_truncatus':('Bottlenose dolphin','Whales'),
'loxodonta_africana':('African elephant','Elephants'),'myotis_lucifugus':('Little brown bat','Bats'),'pteropus_vampyrus':('Large flying fox','Bats'),'dasypus_novemcinctus':('Nine-banded armadillo','Armadillos'),
'monodelphis_domestica':('Grey short-tailed opossum','Marsupials'),'sarcophilus_harrisii':('Tasmanian devil','Marsupials'),'ornithorhynchus_anatinus':('Platypus','Egg-laying mammals'),
'gallus_gallus':('Chicken','Birds'),'taeniopygia_guttata':('Zebra finch','Birds'),'struthio_camelus':('Ostrich','Birds'),'anolis_carolinensis':('Green anole lizard','Reptiles'),'chrysemys_picta_bellii':('Painted turtle','Reptiles'),'crocodylus_porosus':('Saltwater crocodile','Reptiles'),
'xenopus_tropicalis':('Western clawed frog','Amphibians'),'danio_rerio':('Zebrafish','Fish'),'takifugu_rubripes':('Fugu (pufferfish)','Fish'),'oryzias_latipes':('Japanese medaka','Fish'),'latimeria_chalumnae':('Coelacanth','Fish'),'petromyzon_marinus':('Sea lamprey','Jawless fish'),
'ciona_intestinalis':('Sea squirt','Invertebrates'),'drosophila_melanogaster':('Fruit fly','Invertebrates'),'caenorhabditis_elegans':('Roundworm (C. elegans)','Invertebrates'),'saccharomyces_cerevisiae':("Baker's yeast",'Fungi')}
def expand(cig):
    out=[]
    for n,c in re.findall(r'(\d*)([MDI])',cig): out+= [c]*(int(n) if n else 1)
    return out
def align(src_seq,src_cig,tgt_seq,tgt_cig):
    a,b=expand(src_cig),expand(tgt_cig); si=ti=0; out=[]
    for x,y in zip(a,b):
        sres= x=='M'; tres= y=='M'
        t=None
        if tres: t=tgt_seq[ti]; ti+=1
        if sres: si+=1; out.append(t if t else '-')
    return ''.join(out)
genes={}; used=set()
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*.json'))):
    d=json.load(open(f)); hs=d['human']['seq']
    if not hs or not d['orthologs']: continue
    orth=[]
    for r in d['orthologs']:
        if r['species'] not in SP or r['species']=='homo_sapiens': continue
        al=align(hs,r['src_cigar'],r['seq'],r['cigar'])
        if len(al)!=len(hs): continue
        orth.append({'sp':r['species'],'id':r['id'],'pid':r['perc_id'],'type':r['type'].replace('ortholog_',''),'al':al}); used.add(r['species'])
    # one best (highest identity) per species
    best={}
    for r in orth:
        if r['sp'] not in best or r['pid']>best[r['sp']]['pid']: best[r['sp']]=r
    if best: genes[d['symbol']]={'human':hs,'human_id':d['human']['protein_id'],'orth':list(best.values())}
pack={'format':1,'source':'Ensembl Compara orthologues (rest.ensembl.org), protein alignments to the human sequence','licence':'Ensembl: open, free to use with attribution','species':{k:{'common':SP[k][0],'group':SP[k][1]} for k in sorted(used)},'genes':genes}
out=os.path.join(os.path.dirname(__file__),'..','apps/desktop/ui/orthologs.json'); json.dump(pack,open(out,'w'),separators=(',',':'))
print(len(genes),'genes',len(used),'species',os.path.getsize(out),'bytes')
