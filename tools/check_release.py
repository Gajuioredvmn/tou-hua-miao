"""Rebuild, check gameplay and migrate old saves. --gate always tests a clean Git snapshot."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

repo = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--previous', type=Path, action='append', help='previous release HTML, repeatable')
parser.add_argument('--migration-only', action='store_true', help='run upgrades against the current build')
parser.add_argument('--gate', metavar='REV', help='check the exact committed files before publishing')
args = parser.parse_args()
if args.gate and (args.previous or args.migration_only):
    parser.error('正式發布必須執行全部檢查。')
if not __debug__:
    sys.exit('請以啟用 assert 的 Python 執行檢查。')


def git(*cmd):
    return subprocess.check_output(['git', *cmd], cwd=repo)


def group(checks):
    failed = []
    for name, cmd in checks:
        print('▸', name, flush=True)
        try:
            result = subprocess.run(cmd, cwd=work, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                    timeout=300, text=True, errors='replace')
        except (OSError, subprocess.TimeoutExpired) as exc:
            failed.append(name)
            print(name, exc, flush=True)
            continue
        if result.returncode:
            failed.append(name)
            print('✕', name, result.stdout[-2500:], flush=True)
        else:
            print('✓', name, result.stdout[-220:].strip(), flush=True)
    return failed


with TemporaryDirectory(dir=repo.parent) as temp:
    tmp = Path(temp)
    work = repo
    failures = []
    fast, graphics, migrations = [], [], []
    if args.gate:
        rev = git('rev-parse','--verify',args.gate+'^{commit}').decode().strip()
        tree = git('rev-parse',rev+'^{tree}').decode().strip()
        stamp = Path(git('rev-parse','--absolute-git-dir').decode().strip())/'thm-tested-tree'
        if stamp.exists() and stamp.read_text().strip()==tree:
            print('已核對相同的成品與測試版本', tree[:12])
            sys.exit(0)
        work=tmp/'game'
        subprocess.run(['git','archive','--format=zip','--output='+str(tmp/'source.zip'),rev],cwd=repo,check=True)
        with ZipFile(tmp/'source.zip') as z:
            z.extractall(work)
        print('檢查正式版',rev,flush=True)
    if not args.migration_only:
        subprocess.run([sys.executable,'build.py','--index'],cwd=work,check=True)
        if args.gate:
            for f in [work/'index.html', work/'sw84.js', *(work/'assets/props').glob('*.js')]:
                path=f.relative_to(work).as_posix()
                if git('show',rev+':'+path)!=f.read_bytes():
                    failures.append(path+' 需要重新建置')
        for name in ('dist/game.js','sw84.js'):
            fast.append((name,['node','--check',name]))
        for path in sorted((work/'tools').glob('test_*')):
            if path.name=='test_legacy_save.py' or path.suffix not in ('.py','.cjs'):
                continue
            tests=graphics if 'swiftshader' in path.read_text().lower() else fast
            tests.append((path.name,['node' if path.suffix=='.cjs' else sys.executable,path]))
    old=args.previous or []
    if not old:
        for ver in (*range(79,87), "86.1", "86.2", "87"):
            name='V'+str(ver)
            ref=subprocess.run(['git','log','-1','--format=%H','--grep=^'+name.replace('.',r'\.')+' '],
                               cwd=repo,capture_output=True,text=True).stdout.strip()
            if not ref:
                failures.append(name+' 缺少 Git 歷史，離線測試可指定 --previous 舊版.html')
                continue
            path=tmp/(name+'.html')
            path.write_bytes(git('show',ref+':index.html'))
            old.append(path)
    for path in old:
        migrations.append((path.name,[sys.executable,'tools/test_legacy_save.py',path.resolve()]))
    with ThreadPoolExecutor(max_workers=3) as pool:
        for failed in pool.map(group,(graphics,fast,migrations)):
            failures.extend(failed)
    print('已執行',len(fast+graphics+migrations),'組檢查')
    if failures:
        sys.exit('尚未通過的項目\n'+'\n'.join(failures))
    if args.gate:
        stamp.write_text(tree+'\n')
    print('全部通過')
