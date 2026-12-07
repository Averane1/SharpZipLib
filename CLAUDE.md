# SharpZipLib: guide for AI coding agents

SharpZipLib is a 20-year-old C# library for Zip, GZip, Tar, BZip2 and LZW. It ships as a NuGet package, so **its public API is a contract with downstream users**. This repo is a fork used for practising AI-assisted development; treat it like a production codebase.

## Layout

| Path | What lives there |
| --- | --- |
| `src/ICSharpCode.SharpZipLib/Zip/` | Zip archives (largest area, ~18.5K lines). `ZipFile.cs` alone is ~5K lines. |
| `src/ICSharpCode.SharpZipLib/Zip/Compression/` | Deflate/Inflate engine (`Deflater*`, `Inflater*`) |
| `src/ICSharpCode.SharpZipLib/Tar/`, `GZip/`, `BZip2/`, `Lzw/` | Other formats |
| `src/ICSharpCode.SharpZipLib/Encryption/`, `Checksum/`, `Core/` | ZipCrypto/AES, CRC/Adler, shared stream and path utilities |
| `test/ICSharpCode.SharpZipLib.Tests/` | NUnit tests, one folder per area; helpers in `TestSupport/` |
| `benchmark/`, `samples/`, `docs/` | Not part of the library build |

## Build and test

```sh
dotnet build src/ICSharpCode.SharpZipLib -f netstandard2.0     # the strictest target; must stay green
dotnet test test/ICSharpCode.SharpZipLib.Tests -f net6.0        # full suite, ~15 s, 406 pass / 5 skipped
dotnet test test/ICSharpCode.SharpZipLib.Tests -f net6.0 --filter "TestCategory=Tar"   # one area
```

- The library targets `netstandard2.0`, `netstandard2.1` and `net6.0`. Code must compile on **netstandard2.0**: no newer BCL APIs without an `#if` and a fallback.
- Category names with spaces (e.g. `Long Running`) break `--filter` equality; use `~` (contains) if you need them.
- Existing `SYSLIB0011` (`BinaryFormatter`) warnings in the tests are known. Don't add new warnings.

## Conventions

- Tabs for indentation in C# (see `.editorconfig`); 2 spaces in XML and YAML.
- NUnit 3 with `[TestFixture]`, `[Test]` and a `[Category("<Area>")]` matching the folder. Tag tests that write to disk with `[Category("CreatesTempFile")]` and clean up after themselves.
- Use the helpers in `TestSupport/` (`Utils`, `ZipTesting`, `Streams`) before writing new ones.
- Match the style of the surrounding file, even where it is dated. Don't modernise code you weren't asked to touch.

## How to work here

1. **Settle the design first.** Before writing code, state the plan, the files you'll touch and any public API impact, and wait for agreement on anything non-trivial. For non-trivial changes, use the `grill-design` skill (`.claude/skills/grill-design/`) to work through the design with the developer first.
2. **Tests before refactors.** Add characterization tests that pin current behaviour, see them pass, then change the code.
3. **Small PRs.** Keep each PR under ~400 changed lines and focused on one thing. Split larger work into a sequence.
4. **Public API changes need explicit approval.** Don't rename, remove or change the signature of any `public` or `protected` member without it.
5. **Run the full test suite and the netstandard2.0 build before saying you're done.** Report failures honestly; never skip or delete a failing test to get green.

## Security-sensitive areas

Archive libraries are an attack surface. Take extra care with, and add tests for:

- **Path traversal ("zip slip")** when extracting entries (`FastZip`, `TarArchive`, `Core/PathUtils`, `WindowsNameTransform`).
- **Decompression bombs** and untrusted size or offset fields in headers.
- **Encryption** (`Encryption/`, `ZipAESStream`): never weaken defaults or log keys and passwords.

## Repo rules

- `origin` is `Averane1/SharpZipLib`. Open PRs against **origin's `master`**, never against `icsharpcode/SharpZipLib` (pushes to `upstream` are disabled).
- Don't edit release and CI plumbing (`appveyor*.yml`, `.github/workflows/release.yml`, `tools/`) unless asked.
- Never commit secrets, tokens or test files containing personal data.
