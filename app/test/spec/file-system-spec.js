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

const fs = require('fs'),
      os = require('os');

const {
  FILE_CHANGED,
  readFile,
  readFileStats,
  writeFile
} = require('../../lib/file-system');

const ENCODING_BASE64 = 'base64',
      ENCODING_UTF8 = 'utf8';

const PNG_BASE64_ENCODED = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAA';

const JPEG_BASE64_ENCODED = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD';

let testFilePaths = [];


describe('FileSystem', function() {

  afterEach(function() {
    try {
      testFilePaths.forEach(testFilePath => {
        fs.unlinkSync(testFilePath);
      });

      testFilePaths = [];
    } catch (e) {
      console.log(e);
    }
  });


  describe('#readFile', function() {

    it('should read file (default encoding=utf8)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      writeFile(fooPath, { contents: 'foo' });

      // when
      const file = readFile(fooPath);

      // then
      expect(file.contents).to.eql('foo');
    });


    it('should read file (encoding=utf8)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      writeFile(fooPath, { contents: 'foo' }, {
        encoding: ENCODING_UTF8
      });

      // when
      const file = readFile(fooPath, {
        encoding: ENCODING_UTF8
      });

      // then
      expect(file.contents).to.eql('foo');
    });


    it('should read file (encoding=base64)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      writeFile(fooPath, { contents: PNG_BASE64_ENCODED }, {
        encoding: ENCODING_BASE64
      });

      // when
      const file = readFile(fooPath, {
        encoding: ENCODING_BASE64
      });

      // then
      expect(file.contents).to.match(/iVBOR/);
    });


    it('should read file (encoding=false)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      writeFile(fooPath, { contents: 'foo' });

      // when
      const file = readFile(fooPath, {
        encoding: false
      });

      // then
      expect(file.contents).to.eql(Buffer.from('foo'));
    });


    it('should set hash', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      const writtenFile = writeFile(fooPath, { contents: 'foo' });

      // when
      const file = readFile(fooPath);

      // then
      expect(file.hash).to.be.a('string');
      expect(file.hash).to.eql(writtenFile.hash);
    });


    it('should set hash (encoding=false)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      const writtenFile = writeFile(fooPath, { contents: 'foo' });

      // when
      const file = readFile(fooPath, {
        encoding: false
      });

      // then
      expect(file.hash).to.eql(writtenFile.hash);
    });


    it('should throw an error', function() {

      // given
      const fooPath = 'foo';

      function read() {

        // when
        readFile(fooPath);
      }

      // then
      expect(read).to.throw();
    });

  });


  describe('#readFileStats', function() {

    it('lastModified', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      const file = writeFile(fooPath, { contents: 'foo' });

      // when
      const fileStats = readFileStats(file);

      // then
      expect(fileStats).to.have.property('lastModified').above(0);
    });


    it('lastModified = 0 (file not found)', function() {

      // given
      const file = { contents: 'foo' };

      // when
      const fileStats = readFileStats(file);

      // then
      expect(fileStats).to.have.property('lastModified').eql(0);
    });


    it('hash', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      const file = writeFile(fooPath, { contents: 'foo' });

      fs.writeFileSync(fooPath, 'bar');

      // when
      const fileStats = readFileStats(file);

      // then
      expect(fileStats.hash).to.be.a('string');
      expect(fileStats.hash).not.to.eql(file.hash);
      expect(fileStats.contents).to.eql('foo');
    });


    it('hash = undefined (file not found)', function() {

      // given
      const file = { path: `${ os.tmpdir() }/modeler_missing.file`, hash: 'abc' };

      // when
      const fileStats = readFileStats(file);

      // then
      expect(fileStats.hash).not.to.exist;
    });

  });


  describe('#writeFile', function() {

    it('should write file (default encoding=utf8)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      // when
      writeFile(fooPath, { contents: 'foo' });

      // then
      const file = readFile(fooPath);

      expect(file.contents).to.eql('foo');
    });


    it('should write file (encoding=UTF8)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      // when
      writeFile(fooPath, { contents: 'foo' }, {
        encoding: ENCODING_UTF8
      });

      // then
      const file = readFile(fooPath, {
        encoding: ENCODING_UTF8
      });

      expect(file.contents).to.eql('foo');
    });


    it('should write PNG file (encoding=BASE64)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      // when
      writeFile(fooPath, { contents: PNG_BASE64_ENCODED }, {
        encoding: ENCODING_BASE64
      });

      // then
      const file = readFile(fooPath, {
        encoding: ENCODING_BASE64
      });

      expect(file.contents).to.match(/iVBORw0KGgoAAAANSUhEUgAAADAA/);
    });


    it('should write JPEG file (encoding=BASE64)', function() {

      // given
      const fooPath = getTestFilePath('foo.file');

      // when
      writeFile(fooPath, { contents: JPEG_BASE64_ENCODED }, {
        encoding: ENCODING_BASE64
      });

      // then
      const file = readFile(fooPath, {
        encoding: ENCODING_BASE64
      });

      expect(file.contents).to.match(/\/9j\/4AAQSkZJRgABAQAAAQABAAA/);
    });


    it('should ensure extension', function() {

      // given
      let fooPath = getTestFilePath('foo.file');

      // remove extension afterwards so fs.unlinkSync works
      fooPath = removeExtension(fooPath);

      // when
      const file = writeFile(fooPath, { contents: 'foo' }, {
        fileType: 'file'
      });

      // then
      expect(file.path).to.eql(`${fooPath}.file`);
    });


    it('set lastModified', function(done) {

      // given
      const fooPath = getTestFilePath('foo.file');

      const file = writeFile(fooPath, { contents: 'foo' });

      setTimeout(() => {

        // when
        const newFile = writeFile(fooPath, file);

        // then
        expect(newFile.lastModified).to.be.above(file.lastModified);

        done();
      }, 100);

    });


    describe('ifUnchanged', function() {

      it('should write unchanged file', function() {

        // given
        const fooPath = getTestFilePath('foo.file');

        const file = writeFile(fooPath, { contents: 'foo' });

        // when
        const newFile = writeFile(fooPath, { ...file, contents: 'bar' }, {
          ifUnchanged: true
        });

        // then
        expect(readFile(fooPath).contents).to.eql('bar');
        expect(newFile.hash).to.eql(readFile(fooPath).hash);
      });


      it('should write touched file with unchanged contents', function() {

        // given
        const fooPath = getTestFilePath('foo.file');

        const file = writeFile(fooPath, { contents: 'foo' });

        const later = new Date(file.lastModified + 5000);

        fs.utimesSync(fooPath, later, later);

        // when
        writeFile(fooPath, { ...file, contents: 'bar' }, {
          ifUnchanged: true
        });

        // then
        expect(readFile(fooPath).contents).to.eql('bar');
      });


      it('should NOT write changed file', function() {

        // given
        const fooPath = getTestFilePath('foo.file');

        const file = writeFile(fooPath, { contents: 'foo' });

        fs.writeFileSync(fooPath, 'external');

        // when
        const write = () => writeFile(fooPath, { ...file, contents: 'bar' }, {
          ifUnchanged: true
        });

        // then
        expect(write).to.throw().with.property('code', FILE_CHANGED);

        expect(readFile(fooPath).contents).to.eql('external');
      });


      it('should NOT write file replaced with older modification time', function() {

        // given
        const fooPath = getTestFilePath('foo.file');

        const file = writeFile(fooPath, { contents: 'foo' });

        fs.writeFileSync(fooPath, 'external');

        const earlier = new Date(file.lastModified - 60000);

        fs.utimesSync(fooPath, earlier, earlier);

        // when
        const write = () => writeFile(fooPath, { ...file, contents: 'bar' }, {
          ifUnchanged: true
        });

        // then
        expect(write).to.throw().with.property('code', FILE_CHANGED);

        expect(readFile(fooPath).contents).to.eql('external');
      });


      it('should NOT write deleted file', function() {

        // given
        const fooPath = getTestFilePath('foo.file');

        const file = writeFile(fooPath, { contents: 'foo' });

        fs.unlinkSync(fooPath);

        // when
        const write = () => writeFile(fooPath, { ...file, contents: 'bar' }, {
          ifUnchanged: true
        });

        // then
        expect(write).to.throw().with.property('code', FILE_CHANGED);

        expect(fs.existsSync(fooPath)).to.be.false;

        // recreate so cleanup works
        fs.writeFileSync(fooPath, '');
      });


      it('should compare lastModified if hash is unknown', function() {

        // given
        const fooPath = getTestFilePath('foo.file');

        const { lastModified } = writeFile(fooPath, { contents: 'foo' });

        // when
        writeFile(fooPath, { contents: 'bar', lastModified }, {
          ifUnchanged: true
        });

        const write = () => writeFile(fooPath, { contents: 'baz', lastModified: lastModified - 60000 }, {
          ifUnchanged: true
        });

        // then
        expect(readFile(fooPath).contents).to.eql('bar');
        expect(write).to.throw().with.property('code', FILE_CHANGED);
      });

      it('should write regardless of changes by default', function() {

        // given
        const fooPath = getTestFilePath('foo.file');

        const file = writeFile(fooPath, { contents: 'foo' });

        fs.writeFileSync(fooPath, 'external');

        // when
        writeFile(fooPath, { ...file, contents: 'bar' });

        // then
        expect(readFile(fooPath).contents).to.eql('bar');
      });

    });


    it('should throw error', function() {

      // given
      const fooPath = 'foo/bar/baz.file';

      function writeFile() {

        // when
        writeFile(fooPath, { contents: 'foo' });
      }

      // then
      expect(writeFile).to.throw();
    });

  });

});

// helpers //////////

function getTestFilePath(fileName) {
  const testPath = `${ os.tmpdir() }/modeler_${ fileName }`;

  testFilePaths.push(testPath);

  return testPath;
}

function removeExtension(filePath) {
  const split = filePath.split('.');

  split.pop();

  return split.join('');
}