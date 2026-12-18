const path=require('node:path')
require('esbuild').buildSync({absWorkingDir:path.resolve(__dirname,'..'),entryPoints:['app.js'],bundle:true,outfile:'public/app.js',alias:{'@':'./upstream/src'}})
