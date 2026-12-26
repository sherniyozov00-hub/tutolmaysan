import esbuild from 'esbuild';
const g={name:'g',setup(b){b.onResolve({filter:/^three$/},()=>({path:'three',namespace:'g'}));b.onLoad({filter:/.*/,namespace:'g'},()=>({contents:'module.exports=window.THREE',loader:'js'}))}};
await esbuild.build({entryPoints:['src/lm.ts'],bundle:true,format:'iife',minify:true,outfile:'/home/claude/runner/mashhur.js',plugins:[g],nodePaths:['/home/claude/dl/n/node_modules'],define:{'import.meta.env.DEV':'false'},logLevel:'warning'});
