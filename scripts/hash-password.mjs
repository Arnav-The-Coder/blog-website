#!/usr/bin/env node
import bcrypt from 'bcryptjs';

const pw = process.argv[2];
if (!pw) {
  console.error('Usage: npm run hash -- <password>');
  process.exit(1);
}

const hash = bcrypt.hashSync(pw, 12);
console.log('\nCopy this into your .env as ADMIN_PASSWORD_HASH:\n');
console.log(hash);
console.log('');
