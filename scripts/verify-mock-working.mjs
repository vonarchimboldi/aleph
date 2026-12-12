import assert from "node:assert/strict";
import {
  attachedBeforeLock, createWorkingFile, exportWorkingFiles, importWorkingFiles, workingQuestions
} from "../mock-prep/working.mjs";

assert.deepEqual(workingQuestions("8, 2, 5–8, 4-5", 65), [2,4,5,6,7,8]);
for (const input of ["", "0", "1, 66", "3-2", "1,,2", "Infinity", "a"]) {
  assert.throws(()=>workingQuestions(input,65));
}
assert.deepEqual(workingQuestions("1–65",65),Array.from({length:65},(_,index)=>index+1));

const mock = {id:"evidence-test",rows:Array(65)};
const pdf = new File(["%PDF-1.4\nSynthetic evidence only.\n"],"working.pdf",{type:"application/pdf"});
const file = await createWorkingFile(mock.id,pdf,[2,5]);
assert.equal(file.blob.type,"application/pdf");
assert.equal(await file.blob.text(),await pdf.text());
const [portable] = await exportWorkingFiles([file]);
const [restored] = await importWorkingFiles([portable],[mock]);
assert.deepEqual(restored.questions,[2,5]);
assert.equal(restored.id,file.id);
assert.equal(await restored.blob.text(),await pdf.text());
assert.deepEqual(await importWorkingFiles(undefined,[mock]),[]);
await assert.rejects(importWorkingFiles([portable,portable],[mock]),/invalid file entry/);
await assert.rejects(importWorkingFiles([{...portable,questions:[66]}],[mock]),/invalid file entry/);
await assert.rejects(importWorkingFiles([{...portable,type:"image/png"}],[mock]),/unsupported file/);
await assert.rejects(importWorkingFiles([{...portable,data:btoa("<html>assets</html>")}],[mock]),/unsupported file/);
await assert.rejects(createWorkingFile(mock.id,new File(["<svg>"],"fake.png"),[1]),/Choose a PDF/);

assert(attachedBeforeLock(mock,file));
assert(attachedBeforeLock({...mock,snapshot:{savedAt:"2026-12-11T12:00:00Z"}},{addedAt:"2026-12-11T11:59:59Z"}));
assert(!attachedBeforeLock({...mock,snapshot:{savedAt:"2026-12-11T12:00:00Z"}},{addedAt:"2026-12-11T12:00:01Z"}));
console.log("Verified question tagging, file formats, evidence timestamps, export and import checks, and old backups.");
