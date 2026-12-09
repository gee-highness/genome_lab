# Genome Lab for Python
Standard-library wrapper around `genome-cli api`. Build the CLI (`cargo build --release -p genome-cli`), set `GENOME_LAB_CLI`, then:
```python
from genome_lab import call, genes
hbb = next(g for g in genes() if g["symbol"] == "HBB")
print(call({"op": "mutate_one", "cds": hbb["cds"], "pos": 19, "base": "T"}))   # sickle-cell change
```
See `notebooks/` and `datasets/`. Teaching models only; not medical advice.
