import {readdirSync, readFileSync} from 'node:fs';
import {extname, join, relative} from 'node:path';

export interface ForbiddenReferenceRule {
    ruleName: string;
    forbiddenPattern: RegExp;
    fileExtensions: readonly string[];
}

// Linhas de comentário podem citar o projeto original (créditos, issues
// herdadas); só código executável e textos exibidos são verificados.
const COMMENT_LINE_PATTERN = /^\s*(\/\/|\/\*|\*)/;

function listSourceFilesRecursively(folderPath: string, excludedFolderPaths: ReadonlySet<string>): string[] {
    if (excludedFolderPaths.has(folderPath)) {
        return [];
    }
    return readdirSync(folderPath, {withFileTypes: true}).flatMap((entry) => {
        const entryPath = join(folderPath, entry.name);
        return entry.isDirectory() ? listSourceFilesRecursively(entryPath, excludedFolderPaths) : [entryPath];
    });
}

function findForbiddenLinesInFile(filePath: string, rule: ForbiddenReferenceRule, sourceRootPath: string): string[] {
    const fileLines = readFileSync(filePath, 'utf8').split('\n');
    return fileLines
        .map((lineText, lineIndex) => ({lineText, lineNumber: lineIndex + 1}))
        .filter(({lineText}) => !COMMENT_LINE_PATTERN.test(lineText) && rule.forbiddenPattern.test(lineText))
        .map(({lineText, lineNumber}) => `${relative(sourceRootPath, filePath)}:${lineNumber}: ${lineText.trim()}`);
}

// Retorna "arquivo:linha: texto" para cada ocorrência, para a falha do teste
// apontar exatamente o que remover.
export function findForbiddenReferencesInSourceTree(sourceRootPath: string, rule: ForbiddenReferenceRule, excludedFolderNames: readonly string[]): string[] {
    const excludedFolderPaths = new Set(excludedFolderNames.map((folderName) => join(sourceRootPath, folderName)));
    return listSourceFilesRecursively(sourceRootPath, excludedFolderPaths)
        .filter((filePath) => rule.fileExtensions.includes(extname(filePath)))
        .flatMap((filePath) => findForbiddenLinesInFile(filePath, rule, sourceRootPath));
}
