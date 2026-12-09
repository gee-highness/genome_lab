"""Genome Lab for Python: run the teaching models through the genome-cli JSON gateway. Standard library only.

    from genome_lab import call, genes
    call({"op": "hw_expected", "p": 0.3})
Set GENOME_LAB_CLI to the path of the genome-cli binary (default: found on PATH).
"""
import json, os, shutil, subprocess

__all__ = ["call", "genes", "cli_path"]


def cli_path():
    p = os.environ.get("GENOME_LAB_CLI") or shutil.which("genome-cli")
    if not p:
        raise FileNotFoundError("genome-cli not found: build it with `cargo build --release -p genome-cli` and set GENOME_LAB_CLI")
    return p


def call(request):
    """Send one request (a dict with an "op" key) and return the result. Raises ValueError on an error reply."""
    r = subprocess.run([cli_path(), "api", "-"], input=json.dumps(request), capture_output=True, text=True, check=True)
    reply = json.loads(r.stdout)
    if "error" in reply:
        raise ValueError(reply["error"])
    return reply["ok"]


def genes(path=None):
    """The bundled real genes (symbol, name, uniprot, chromosome, cds, protein). Reads crates/genome-data/data/genes.json."""
    path = path or os.path.join(os.path.dirname(__file__), "..", "..", "crates", "genome-data", "data", "genes.json")
    with open(path, encoding="utf-8") as f:
        return json.load(f)["genes"]
