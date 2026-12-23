// list every scene file here, in any order (z decides stacking)
['s01_demo_open', 's02_demo_flash', 's03_demo_end'].forEach((n) => document.write(`<script src="scenes/${n}.js"><\/script>`));
