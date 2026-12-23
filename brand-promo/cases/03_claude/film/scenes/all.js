// scene list (load order matters only for shared globals like MAP; z decides stacking)
['s01_hook', 's02_wordlock', 's03_05_brand', 's06_07_code_map', 's08_artifact', 's10_wall', 's11_thinking', 's12_timeline', 's13_parallel', 's14_anthropic', 's15_tactile', 's16_endcard'].forEach((n) => document.write(`<script src="scenes/${n}.js"><\/script>`));
