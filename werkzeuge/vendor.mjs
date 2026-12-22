// Bündelt die Bibliotheken nach vendor/, damit die App ohne fremde Server und ohne Empfang startet.
// Nur nötig, wenn Firebase oder lit-html aktualisiert werden: npm run vendor
import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';

const buendeln = (inhalt, ziel) => build({
  stdin: { contents: inhalt, resolveDir: process.cwd() },
  bundle: true, format: 'esm', minify: true, target: 'es2020', legalComments: 'none', outfile: ziel,
});

await buendeln(`
export { html, render, nothing } from 'lit-html';
export { repeat } from 'lit-html/directives/repeat.js';
export { live } from 'lit-html/directives/live.js';`, 'vendor/lit.js');

await buendeln(`
export { initializeApp } from 'firebase/app';
export { getAuth, onAuthStateChanged, signInWithPopup, signInWithCredential, GoogleAuthProvider, signOut, connectAuthEmulator } from 'firebase/auth';
export { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, onSnapshot, writeBatch, deleteField, increment, FieldPath, getDocFromServer, getDocsFromServer, waitForPendingWrites, runTransaction, clearIndexedDbPersistence, terminate } from 'firebase/firestore';`, 'vendor/firebase.js');

await copyFile('node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', 'fonts/figtree.woff2');
