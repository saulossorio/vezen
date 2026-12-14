#!/usr/bin/env node
/* Nome antigo do verificador de tom, mantido para o gancho de pre-commit. O verificador é o do Grin, copiado de
   dist/check-tone.cjs em tools/check-tone.cjs a cada atualização do Grin. Uso: node tools/check-tone.cjs */
'use strict';
const path = require('path');
process.argv = [process.argv[0], path.join(__dirname, 'check-tone.cjs'), path.join(__dirname, '..', 'index.html')];
require('./check-tone.cjs');
