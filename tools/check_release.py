"""Run every regression with disposable browser profiles. Never pushes or edits a live site."""
import argparse
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--previous', type=Path, action='append', help='previous release HTML, repeatable')
parser.add_argument('--migration-only', action='store_true', help='run upgrades against the current build')
args = parser.parse_args()
failures = []
checks = []


def check(name, *cmd):
    print('▸', name, flush=True)
    checks.append(name)
    if subprocess.run(cmd, cwd=root).returncode:
        failures.append(name)


if not args.migration_only:
    subprocess.run([sys.executable, 'build.py', '--index'], cwd=root, check=True)
    for name in ('dist/game.js', 'sw84.js'):
        check(name, 'node', '--check', name)
    for path in sorted((root / 'tools').glob('test_*')):
        if path.name == 'test_legacy_save.py' or path.suffix not in ('.py', '.cjs'):
            continue
        check(path.name, 'node' if path.suffix == '.cjs' else sys.executable, path)

with TemporaryDirectory() as tmp:
    old = args.previous or []
    if not old:
        # Extract game pages from local Git history. No dependency on old public URLs.
        for ver in range(79, 84):
            name = 'V' + str(ver)
            ref = subprocess.run(['git', 'log', '-1', '--format=%H', '--grep=^' + name + ' '],
                                 cwd=root, capture_output=True, text=True).stdout.strip()
            if not ref:
                failures.append(name + ' 缺少 Git 歷史，可指定 --previous 舊版.html')
                continue
            path = Path(tmp) / (name + '.html')
            with path.open('wb') as out:
                subprocess.run(['git', 'show', ref + ':index.html'], cwd=root, stdout=out, check=True)
            old.append(path)
    for path in old:
        check(path.name, sys.executable, 'tools/test_legacy_save.py', path.resolve())

print('已執行', len(checks), '組檢查')
if failures:
    sys.exit('尚未通過的項目\n' + '\n'.join(failures))
print('全部通過')
