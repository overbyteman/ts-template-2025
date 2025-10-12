#!/usr/bin/env bun
import { readdir, readFile, writeFile, stat } from 'fs/promises';
import { join, extname } from 'path';

interface Replacement {
  file: string;
  line: number;
  original: string;
  replacement: string;
}

class ConsoleLogReplacer {
  private replacements: Replacement[] = [];
  private loggerImport = "import { logger } from '../infrastructure/logging/enhanced-logger';";

  async replaceInDirectory(dir: string): Promise<void> {
    const files = await readdir(dir);
    
    for (const file of files) {
      const filePath = join(dir, file);
      const stats = await stat(filePath);
      
      if (stats.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
        await this.replaceInDirectory(filePath);
      } else if (stats.isFile() && this.isTypeScriptFile(file)) {
        await this.replaceInFile(filePath);
      }
    }
  }

  private isTypeScriptFile(file: string): boolean {
    const ext = extname(file);
    return ext === '.ts' || ext === '.tsx';
  }

  private async replaceInFile(filePath: string): Promise<void> {
    try {
      const content = await readFile(filePath, 'utf-8');
      const lines = content.split('\n');
      let modified = false;
      let hasLoggerImport = content.includes('import { logger }');

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmedLine = line.trim();

        // Skip if already has logger import or is a comment
        if (trimmedLine.startsWith('//') || trimmedLine.startsWith('*')) {
          continue;
        }

        // Replace console.log patterns
        if (trimmedLine.includes('console.log(')) {
          const replacement = this.replaceConsoleLog(line, i + 1);
          if (replacement) {
            lines[i] = replacement;
            modified = true;
            this.replacements.push({
              file: filePath,
              line: i + 1,
              original: line,
              replacement: replacement
            });
          }
        }

        // Replace console.error patterns
        if (trimmedLine.includes('console.error(')) {
          const replacement = this.replaceConsoleError(line, i + 1);
          if (replacement) {
            lines[i] = replacement;
            modified = true;
            this.replacements.push({
              file: filePath,
              line: i + 1,
              original: line,
              replacement: replacement
            });
          }
        }

        // Replace console.warn patterns
        if (trimmedLine.includes('console.warn(')) {
          const replacement = this.replaceConsoleWarn(line, i + 1);
          if (replacement) {
            lines[i] = replacement;
            modified = true;
            this.replacements.push({
              file: filePath,
              line: i + 1,
              original: line,
              replacement: replacement
            });
          }
        }

        // Replace console.debug patterns
        if (trimmedLine.includes('console.debug(')) {
          const replacement = this.replaceConsoleDebug(line, i + 1);
          if (replacement) {
            lines[i] = replacement;
            modified = true;
            this.replacements.push({
              file: filePath,
              line: i + 1,
              original: line,
              replacement: replacement
            });
          }
        }
      }

      // Add logger import if needed and file was modified
      if (modified && !hasLoggerImport) {
        const importIndex = this.findImportIndex(lines);
        if (importIndex >= 0) {
          lines.splice(importIndex + 1, 0, this.loggerImport);
        }
      }

      if (modified) {
        await writeFile(filePath, lines.join('\n'), 'utf-8');
        console.log(`✅ Updated: ${filePath}`);
      }
    } catch (error) {
      console.error(`❌ Error processing ${filePath}:`, error);
    }
  }

  private findImportIndex(lines: string[]): number {
    let lastImportIndex = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim().startsWith('import ')) {
        lastImportIndex = i;
      }
    }
    return lastImportIndex;
  }

  private replaceConsoleLog(line: string, lineNumber: number): string | null {
    const indent = line.match(/^(\s*)/)?.[1] || '';
    
    // Extract the content inside console.log()
    const match = line.match(/console\.log\((.+)\);?$/);
    if (!match) return null;

    const content = match[1].trim();
    
    // Handle different patterns
    if (content.startsWith('`') && content.endsWith('`')) {
      // Template literal
      const message = content.slice(1, -1);
      return `${indent}logger.info(${content});`;
    } else if (content.startsWith("'") || content.startsWith('"')) {
      // String literal
      return `${indent}logger.info(${content});`;
    } else if (content.includes('JSON.stringify')) {
      // Object logging
      const objectMatch = content.match(/JSON\.stringify\((.+)\)/);
      if (objectMatch) {
        const object = objectMatch[1];
        return `${indent}logger.info('Debug info', ${object});`;
      }
    } else if (content.includes(',')) {
      // Multiple arguments
      const parts = this.splitConsoleArgs(content);
      if (parts.length >= 2) {
        const message = parts[0];
        const context = parts.slice(1).join(', ');
        return `${indent}logger.info(${message}, { data: ${context} });`;
      }
    }

    // Default case
    return `${indent}logger.info(${content});`;
  }

  private replaceConsoleError(line: string, lineNumber: number): string | null {
    const indent = line.match(/^(\s*)/)?.[1] || '';
    
    const match = line.match(/console\.error\((.+)\);?$/);
    if (!match) return null;

    const content = match[1].trim();
    
    // Handle error objects
    if (content.includes('error') && content.includes(':')) {
      const parts = this.splitConsoleArgs(content);
      if (parts.length >= 2) {
        const message = parts[0];
        const error = parts[1];
        return `${indent}logger.error(${message}, ${error});`;
      }
    }

    return `${indent}logger.error(${content});`;
  }

  private replaceConsoleWarn(line: string, lineNumber: number): string | null {
    const indent = line.match(/^(\s*)/)?.[1] || '';
    
    const match = line.match(/console\.warn\((.+)\);?$/);
    if (!match) return null;

    const content = match[1].trim();
    
    // Check for security-related warnings
    if (content.includes('SECURITY') || content.includes('🔐')) {
      const message = content.replace(/['"]/g, '');
      return `${indent}logger.security('${message}');`;
    }

    return `${indent}logger.warn(${content});`;
  }

  private replaceConsoleDebug(line: string, lineNumber: number): string | null {
    const indent = line.match(/^(\s*)/)?.[1] || '';
    
    const match = line.match(/console\.debug\((.+)\);?$/);
    if (!match) return null;

    const content = match[1].trim();
    return `${indent}logger.debug(${content});`;
  }

  private splitConsoleArgs(content: string): string[] {
    // Simple argument splitting (doesn't handle complex cases)
    const args: string[] = [];
    let current = '';
    let inString = false;
    let stringChar = '';
    let depth = 0;

    for (let i = 0; i < content.length; i++) {
      const char = content[i];
      
      if (!inString && (char === '"' || char === "'")) {
        inString = true;
        stringChar = char;
        current += char;
      } else if (inString && char === stringChar) {
        inString = false;
        current += char;
      } else if (!inString && char === ',') {
        if (depth === 0) {
          args.push(current.trim());
          current = '';
          continue;
        }
        current += char;
      } else if (!inString && (char === '(' || char === '{' || char === '[')) {
        depth++;
        current += char;
      } else if (!inString && (char === ')' || char === '}' || char === ']')) {
        depth--;
        current += char;
      } else {
        current += char;
      }
    }

    if (current.trim()) {
      args.push(current.trim());
    }

    return args;
  }

  printSummary(): void {
    console.log('\n📊 Replacement Summary:');
    console.log(`Total replacements: ${this.replacements.length}`);
    
    const files = new Set(this.replacements.map(r => r.file));
    console.log(`Files modified: ${files.size}`);
    
    console.log('\n📝 Detailed changes:');
    this.replacements.forEach((replacement, index) => {
      console.log(`${index + 1}. ${replacement.file}:${replacement.line}`);
      console.log(`   - ${replacement.original.trim()}`);
      console.log(`   + ${replacement.replacement.trim()}`);
      console.log('');
    });
  }
}

// Main execution
async function main() {
  const srcDir = join(process.cwd(), 'src');
  const replacer = new ConsoleLogReplacer();
  
  console.log('🔄 Starting console.log replacement...');
  console.log(`📁 Processing directory: ${srcDir}`);
  
  await replacer.replaceInDirectory(srcDir);
  replacer.printSummary();
  
  console.log('\n✅ Console.log replacement completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Review the changes');
  console.log('2. Test the application');
  console.log('3. Run: bun run lint');
  console.log('4. Run: bun run test');
}

if (import.meta.main) {
  main().catch(console.error);
}
