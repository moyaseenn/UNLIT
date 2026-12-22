ObjC.import('Quartz')
function run(argv) { const d = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(argv[0])); let s = ''; for (let i = 0; i < d.pageCount; i++) s += '\n=== page ' + (i + 1) + '\n' + ObjC.unwrap(d.pageAtIndex(i).string); return s }
