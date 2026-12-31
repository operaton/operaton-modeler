/**
 * Copyright Camunda Services GmbH and/or licensed to Camunda Services GmbH
 * under one or more contributor license agreements. See the NOTICE file
 * distributed with this work for additional information regarding copyright
 * ownership.
 *
 * Camunda licenses this file to you under the MIT; you may not use this file
 * except in compliance with the MIT License.
 */

'use strict';

const crypto = require('crypto'),
      fs = require('fs'),
      path = require('path');

const {
  assign,
  pick
} = require('min-dash');

const log = require('./log')('app:file-system');

/**
 * @typedef FileDescriptor
 * @property {string|Buffer} contents
 * @property {string} [hash] - SHA-256 of the raw file contents as last read or written
 * @property {number} lastModified
 * @property {string} name
 * @property {string} path
 */

const FILE_PROPERTIES = [
  'contents',
  'hash',
  'lastModified',
  'name',
  'path'
];

const ENCODING_BASE64 = 'base64',
      ENCODING_UTF8 = 'utf8';

/**
 * Error code signaling that a file changed on disk since it was last read
 * or written, cf. `options.ifUnchanged` of #writeFile.
 */
const FILE_CHANGED = 'FILE_CHANGED';

module.exports.FILE_CHANGED = FILE_CHANGED;


/**
 * Read file.
 *
 * @param {string} filePath - Filepath.
 * @param {Object} [options] - Options.
 * @param {string|false} [options.encoding] - Encoding. Set to false to receive Buffer.
 *
 * @return {FileDescriptor}
 */
module.exports.readFile = function(filePath, options = {}) {
  let { encoding } = options;

  if (!encoding && encoding !== false) {
    encoding = ENCODING_UTF8;
  }

  const buffer = fs.readFileSync(filePath);

  return createFile({
    path: filePath,
    contents: encoding ? buffer.toString(encoding) : buffer,
    hash: getHash(buffer),
    lastModified: getLastModifiedTicks(filePath)
  });
};

/**
 * Read file stats for file.
 *
 * Returns the current `lastModified` and `hash` of the file on disk; both are
 * unset (`0` and `undefined`) if the file does not exist (anymore).
 *
 * @param {Object} file - File.
 *
 * @return {FileDescriptor}
 */
module.exports.readFileStats = function(file) {
  const { path } = file;

  return createFile(file, {
    hash: getFileHash(path),
    lastModified: getLastModifiedTicks(path)
  });
};

/**
 * Write file.
 *
 * @param {string} filePath - Filepath.
 * @param {Object} file - File.
 * @param {Object} [options] - Options.
 * @param {Object} [options.encoding] - Encoding.
 * @param {boolean} [options.ifUnchanged=false] - Only write if the file on
 * disk still is the revision described by `file` (its `hash` or, if unknown,
 * its `lastModified`). Throws an error with code `FILE_CHANGED` otherwise,
 * including when the file was deleted.
 *
 * @return {Object}
 */
module.exports.writeFile = function(filePath, file, options = {}) {
  let { contents } = file;

  let {
    encoding,
    fileType,
    ifUnchanged
  } = options;

  if (!encoding) {
    encoding = ENCODING_UTF8;
  }

  if (encoding === ENCODING_BASE64) {
    contents = getBase64Contents(contents);
  }

  if (fileType) {
    filePath = ensureExtension(filePath, fileType);
  }

  if (ifUnchanged) {
    assertUnchanged(filePath, file);
  }

  file = createFile(file, {
    path: filePath
  });

  const buffer = Buffer.from(contents, encoding);

  fs.writeFileSync(filePath, buffer);

  return createFile(file, {
    hash: getHash(buffer),
    lastModified: getLastModifiedTicks(filePath)
  });
};

// helpers //////////

/**
 * Throw if the file at the given path is not (anymore) the revision
 * described by the given file descriptor.
 *
 * The content hash is authoritative if known: a file that was merely touched
 * still matches, a file replaced with different contents does not, regardless
 * of its modification time. Without a hash we fall back to `lastModified`.
 *
 * @param {string} filePath
 * @param {FileDescriptor} file
 */
function assertUnchanged(filePath, file) {

  const lastModified = getLastModifiedTicks(filePath, { silent: true });

  if (!lastModified) {
    throw createFileChangedError(filePath, 'was deleted');
  }

  const changed = file.hash
    ? getFileHash(filePath) !== file.hash
    : lastModified !== file.lastModified;

  if (changed) {
    throw createFileChangedError(filePath, 'was changed');
  }
}

function createFileChangedError(filePath, reason) {
  const error = new Error(`File "${ filePath }" ${ reason } on disk`);

  error.code = FILE_CHANGED;

  return error;
}

/**
 * Return the SHA-256 hash of the given contents.
 *
 * @param {Buffer} buffer
 *
 * @return {string}
 */
function getHash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * Return the hash of the file at the given path or `undefined`
 * if it cannot be read.
 *
 * @param {string} filePath
 *
 * @return {string|undefined}
 */
function getFileHash(filePath) {
  try {
    return getHash(fs.readFileSync(filePath));
  } catch (err) {
    return undefined;
  }
}

/**
 * Return last modified for the given file path.
 *
 * @param {string} filePath - Filepath.
 * @param {Object} [options]
 * @param {boolean} [options.silent=false] - Do not log a missing file.
 *
 * @return {Integer}
 */
function getLastModifiedTicks(filePath, options = {}) {
  try {
    const stats = fs.statSync(filePath);

    return stats.mtime.getTime() || 0;
  } catch (err) {
    if (!options.silent) {
      log.error(`Unable to read lastModified of file "${ filePath }"`);
    }

    return 0;
  }
}


/**
 * Create a file descriptor from optional old file and new file properties.
 * Assures only known properties are used.
 *
 * @param {FileDescriptor} oldFile
 * @param {FileDescriptor} newFile
 *
 * @return {FileDescriptor}
 */
function createFile(oldFile, newFile) {
  if (!newFile) {
    newFile = oldFile;
    oldFile = {};
  } else {
    oldFile = pick(oldFile, FILE_PROPERTIES);
  }

  newFile = pick(newFile, FILE_PROPERTIES);

  if (newFile.path) {
    newFile.name = path.basename(newFile.path);
  }

  return assign({}, oldFile, newFile);
}


/**
 * Ensure that the file path has an extension,
 * defaulting to defaultExtension if non is present.
 *
 * @param {string} filePath
 * @param {string} defaultExtension
 *
 * @return {string} filePath that definitely has an extension
 */
function ensureExtension(filePath, defaultExtension) {
  const extension = path.extname(filePath);

  return extension ? filePath : `${filePath}.${defaultExtension}`;
}

function getBase64Contents(contents) {
  return contents.replace(/^data:image\/(jpeg|png)+;base64,/, '');
}