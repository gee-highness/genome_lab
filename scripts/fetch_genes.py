#!/usr/bin/env python3
"""Fetch coding sequences for the gene picker from Ensembl and check them against UniProt.

Writes crates/genome-data/data/genes.json. Run: python3 scripts/fetch_genes.py
Sources: Ensembl REST (https://rest.ensembl.org, assembly GRCh38) and UniProt REST.
Each record stores versions and the fetch date so the data manifest stays honest.
"""
import datetime, json, subprocess, sys

GENES = [("HBB", "P68871"), ("INS", "P01308"), ("TP53", "P04637"), ("HBA1", "P69905"), ("KRAS", "P01116"), ("CFTR", "P13569"), ("BRCA1", "P38398"), ("MB", "P02144"), ("GCG", "P01275"), ("PTEN", "P60484"), ("TYR", "P14679"), ("F8", "P00451"), ("OPN1LW", "P04000"), ("ABO", "P16442")]
CODON = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG"
IDX = {"T": 0, "C": 1, "A": 2, "G": 3}


def get(url):
    import time
    for attempt in range(4):
        try:
            return subprocess.run(["curl", "-sf", "-m", "60", "-A", "genome-lab", url], capture_output=True, text=True, check=True).stdout
        except subprocess.CalledProcessError:
            if attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))


def translate(cds):
    out = ""
    for i in range(0, len(cds) - 2, 3):
        a = CODON[16 * IDX[cds[i]] + 4 * IDX[cds[i + 1]] + IDX[cds[i + 2]]]
        if a == "*":
            break
        out += a
    return out


genes = []
for symbol, acc in GENES:
    info = json.loads(get(f"https://rest.ensembl.org/lookup/symbol/homo_sapiens/{symbol}?expand=0;content-type=application/json"))
    enst = info["canonical_transcript"].split(".")[0]
    cds = get(f"https://rest.ensembl.org/sequence/id/{enst}?type=cds;content-type=text/plain").strip().upper()
    protein = None
    # Ensembl's canonical transcript can be a UniProt isoform, so try the isoforms too.
    for cand in [acc] + [f"{acc}-{i}" for i in range(2, 6)]:
        try:
            fasta = get(f"https://rest.uniprot.org/uniprotkb/{cand}.fasta")
        except subprocess.CalledProcessError:
            continue
        pr = "".join(fasta.splitlines()[1:])
        if translate(cds) == pr:
            protein = pr
            break
    if protein is None:
        sys.exit(f"{symbol}: Ensembl CDS does not translate to UniProt {acc} or its isoforms")
    genes.append({
        "symbol": symbol,
        "name": info["description"].split(" [")[0],
        "ensembl_gene": info["id"],
        "ensembl_transcript": info["canonical_transcript"],
        "assembly": info["assembly_name"],
        "chromosome": info["seq_region_name"],
        "uniprot": acc,
        "protein": protein,
        "cds": cds,
    })
    print(f"{symbol}: {len(cds)} bases, {len(protein)} amino acids, matches UniProt {acc}")

out = {"fetched": datetime.date.today().isoformat(), "sources": "Ensembl REST (GRCh38), UniProt REST", "genes": genes}
json.dump(out, open("crates/genome-data/data/genes.json", "w"), indent=1)
