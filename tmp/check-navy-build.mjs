import { build } from 'vite';
import config from '../vite.config.js';
await build({...config,configFile:false,plugins:config.plugins.filter(p=>p.name!=='visualizer'),build:{...config.build,outDir:'artifacts/navy-clothing/build'}});
