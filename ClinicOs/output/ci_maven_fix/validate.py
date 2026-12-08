from pathlib import Path
import yaml

work = Path(__file__).parent
source = work.parents[2] / '.github' / 'workflows' / 'ci.yaml'
original = yaml.safe_load(source.read_text(encoding='utf-8'))
updated = yaml.safe_load((work / 'ci.yaml').read_text(encoding='utf-8'))
assert original['jobs']['frontend'] == updated['jobs']['frontend']
assert original['jobs']['terraform'] == updated['jobs']['terraform']
old_steps = original['jobs']['backend']['steps']
steps = updated['jobs']['backend']['steps']
assert steps[:2] == old_steps[:2]
assert steps[-1] == old_steps[-1]
assert len(steps) == len(old_steps) + 2
bootstrap = next(s for s in steps if s['name'] == 'Bootstrap Maven Wrapper')
script = bootstrap['run']
assert script.rstrip().endswith('exit 1')
assert 'clean verify' not in script
assert bootstrap['env']['MVNW_VERBOSE'] == 'true'
assert '~/.m2/wrapper/dists' == steps[2]['with']['path']
(work / 'bootstrap.sh').write_text(script, encoding='utf-8', newline='\n')
print('YAML valid. Frontend, Terraform, and the build/test command are unchanged.')
