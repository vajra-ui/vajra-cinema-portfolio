from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
items = ['src', 'scripts', 'server', 'public', 'drizzle', '.openai/hosting.json',
         'package.json', 'package-lock.json', 'index.html', 'README.md', 'vite.config.ts',
         'tsconfig.json', 'tailwind.config.cjs', 'postcss.config.cjs', 'build-worker.mjs', '.gitignore']
target = root / 'public/vajra-portfolio-source.zip'
with ZipFile(target, 'w', ZIP_DEFLATED) as archive:
    for item in items:
        origin = root / item
        for source in sorted(origin.rglob('*')) if origin.is_dir() else [origin]:
            if source.is_file() and source != target:
                archive.write(source, source.relative_to(root))
