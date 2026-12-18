import { Token, TokenType } from '../../types';

export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let line = 1;
  let col = 1;
  let i = 0;

  while (i < code.length) {
    const char = code[i];

    // Newline tracking
    if (char === '\n') {
      line++;
      col = 1;
      i++;
      continue;
    }

    // Whitespace
    if (/\s/.test(char)) {
      col++;
      i++;
      continue;
    }

    // Comments: ;; ... or ; ...
    if (char === ';') {
      let commentVal = '';
      while (i < code.length && code[i] !== '\n') {
        commentVal += code[i];
        i++;
      }
      tokens.push({
        type: 'COMMENT',
        value: commentVal,
        line,
        col
      });
      continue;
    }

    // Parentheses
    if (char === '(') {
      tokens.push({ type: 'LPAREN', value: '(', line, col });
      i++;
      col++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: 'RPAREN', value: ')', line, col });
      i++;
      col++;
      continue;
    }

    // Strings: "..."
    if (char === '"') {
      let strVal = '';
      const startCol = col;
      i++; // skip opening quote
      col++;
      while (i < code.length && code[i] !== '"') {
        if (code[i] === '\\' && i + 1 < code.length) {
          strVal += code[i + 1];
          i += 2;
          col += 2;
        } else {
          strVal += code[i];
          i++;
          col++;
        }
      }
      if (i < code.length && code[i] === '"') {
        i++; // skip closing quote
        col++;
      }

      // Check if string matches a hash seal pattern like [0x7FEE26DBFF29]
      if (/^\[0x[0-9A-Fa-f]{8,16}\]$/.test(strVal) || /^\[[0-9A-Fa-f]{8,16}\]$/.test(strVal)) {
        tokens.push({ type: 'HASH_SEAL', value: strVal, line, col: startCol });
      } else {
        tokens.push({ type: 'STRING', value: strVal, line, col: startCol });
      }
      continue;
    }

    // Hash Seal directly in brackets: [0x7FEE26DBFF29] or [7FEE26DBFF29]
    if (char === '[') {
      let bracketVal = '[';
      const startCol = col;
      i++;
      col++;
      while (i < code.length && code[i] !== ']') {
        bracketVal += code[i];
        i++;
        col++;
      }
      if (i < code.length && code[i] === ']') {
        bracketVal += ']';
        i++;
        col++;
      }
      tokens.push({ type: 'HASH_SEAL', value: bracketVal, line, col: startCol });
      continue;
    }

    // Keywords starting with :
    if (char === ':') {
      let kwVal = ':';
      const startCol = col;
      i++;
      col++;
      while (i < code.length && /[a-zA-Z0-9_]/.test(code[i])) {
        kwVal += code[i];
        i++;
        col++;
      }
      tokens.push({ type: 'KEYWORD', value: kwVal, line, col: startCol });
      continue;
    }

    // Operators and Special Glyphs
    if (['∇', 'Δ', 'Σ', 'Π', '↑', '↓', '⊕', '⬡', '🛡', '⚡', '⇄', 'λ'].includes(char)) {
      tokens.push({ type: 'GLYPH_OPERATOR', value: char, line, col });
      i++;
      col++;
      continue;
    }

    // Identifiers, Glyphs (𝚯_Ctx, 𝚯_Auth, 𝚯_Cost, 𝚯_Hash, 𝚯_Sync, Ω_O, Ω_A...), Primitives
    if (/[a-zA-Z0-9_𝚯ΩáéíóúÁÉÍÓÚñÑ]/.test(char)) {
      let ident = '';
      const startCol = col;
      while (i < code.length && /[a-zA-Z0-9_𝚯ΩáéíóúÁÉÍÓÚñÑ.-]/.test(code[i])) {
        ident += code[i];
        i++;
        col++;
      }

      let type: TokenType = 'IDENTIFIER';
      if (ident === '𝚯_Ctx' || ident === '𝚯_Context' || ident === 'Ω_O' || ident === 'Ω_Origen') type = 'GLYPH_CTX';
      else if (ident === '𝚯_Auth' || ident === '𝚯_Author' || ident === 'Ω_A' || ident === 'Ω_Alma') type = 'GLYPH_AUTH';
      else if (ident === '𝚯_Cost' || ident === '𝚯_Compute' || ident === 'Ω_P' || ident === 'Ω_Poder') type = 'GLYPH_COST';
      else if (ident === '𝚯_Hash' || ident === '𝚯_HashSeal' || ident === 'Ω_S' || ident === 'Ω_Sello') type = 'GLYPH_HASH';
      else if (ident === '𝚯_Sync' || ident === '𝚯_Timestamp' || ident === 'Ω_T' || ident === 'Ω_Tiempo') type = 'GLYPH_SYNC';
      else if (ident.startsWith('𝚯_') || ident.startsWith('Ω_')) type = 'GLYPH_OPERATOR';
      else if ([
        'DISPATCH', 'INVOCAR', 'COMPRESS', 'COMPRIMIR', 'SYNCHRONIZE', 'VIBRAR', 'ANCHOR', 'ANCLAR',
        'COLLAPSE', 'COLAPSAR', 'FLUIR', 'SUPERPONER', 'ENTRELAZAR', 'TRANSMUTAR', 'PROTEGER'
      ].includes(ident.toUpperCase())) {
        type = 'PRIMITIVE';
        ident = ident.toUpperCase();
      } else if (!isNaN(Number(ident))) {
        type = 'NUMBER';
      }

      tokens.push({ type, value: ident, line, col: startCol });
      continue;
    }

    // Unknown single character token fallback
    tokens.push({ type: 'IDENTIFIER', value: char, line, col });
    i++;
    col++;
  }

  return tokens;
}

