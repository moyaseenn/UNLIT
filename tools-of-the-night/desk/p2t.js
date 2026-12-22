ObjC.import('Quartz');ObjC.import('Foundation');
function run(a){var d=$.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0]));var s=d.string;s.writeToFileAtomicallyEncodingError(a[1],true,4,null);return a[1]+" "+d.pageCount}
