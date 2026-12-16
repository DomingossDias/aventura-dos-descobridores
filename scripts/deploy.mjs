// Publica dist/ no branch gh-pages do repositório "origin".
import { execSync } from 'node:child_process';
import { mkdtempSync, cpSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const run = (c, cwd) => execSync(c, { stdio: 'inherit', cwd });
run('npm test');
run('npm run build');
const remote = execSync('git remote get-url origin').toString().trim();
const dir = mkdtempSync(join(tmpdir(), 'pages-'));
cpSync('dist', dir, { recursive: true });
writeFileSync(join(dir, '.nojekyll'), '');
run('git init -q -b gh-pages', dir);
run('git add -A', dir);
run('git -c user.name="deploy" -c user.email="deploy@users.noreply.github.com" commit -q -m "Publicar build"', dir);
run(`git push -f "${remote}" gh-pages`, dir);
