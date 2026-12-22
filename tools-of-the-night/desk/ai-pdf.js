ObjC.import('PDFKit');ObjC.import('Foundation');
function run(a){const d=$.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0]));return d.isNil()?'none':ObjC.unwrap(d.string)}
