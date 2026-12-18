import { ASTNode, Token } from '../../types';

export interface ParseResult {
  ast: ASTNode;
  sovereigntyValidated: boolean;
  missingSovereigntyGlyphs: string[];
  unbalancedParens: number;
  origen: string;
  autor: string;
  contenido: string;
  valorNominal: string;
  sello: string;
  disparador: string;
  primitiveCalls: { action: string; args: Record<string, any>; line: number }[];
}

export function parse(tokens: Token[]): ParseResult {
  const children: ASTNode[] = [];
  let origen = '';
  let autor = '';
  let contenido = '';
  let valorNominal = '';
  let sello = '';
  let disparador = '';
  let unbalancedParens = 0;
  const primitiveCalls: { action: string; args: Record<string, any>; line: number }[] = [];

  const foundSovereignty = {
    O: false,
    A: false,
    P: false,
    S: false,
    T: false
  };

  let idx = 0;

  function peek(): Token | null {
    return idx < tokens.length ? tokens[idx] : null;
  }

  function advance(): Token | null {
    if (idx < tokens.length) {
      return tokens[idx++];
    }
    return null;
  }

  while (idx < tokens.length) {
    const token = peek();
    if (!token) break;

    if (token.type === 'COMMENT') {
      advance();
      continue;
    }

    if (token.type === 'RPAREN') {
      unbalancedParens++;
      advance();
      continue;
    }

    if (token.type === 'LPAREN') {
      advance(); // consume '('
      const head = peek();

      if (!head) {
        unbalancedParens++;
        break;
      }

      // Handle Header / Quad-Header Blocks
      if (['GLYPH_CTX', 'GLYPH_AUTH', 'GLYPH_COST', 'GLYPH_HASH', 'GLYPH_SYNC'].includes(head.type)) {
        const glyphToken = advance()!;
        const nodeProps: Record<string, any> = {};

        while (idx < tokens.length && peek()?.type !== 'RPAREN') {
          const argTok = advance();
          if (!argTok) break;

          if (argTok.type === 'STRING' || argTok.type === 'HASH_SEAL' || argTok.type === 'IDENTIFIER') {
            nodeProps['defaultArg'] = argTok.value;
          } else if (argTok.type === 'KEYWORD') {
            const key = argTok.value.replace(/^:/, '');
            const valTok = advance();
            if (valTok) {
              nodeProps[key] = valTok.value;
            }
          }
        }

        if (peek()?.type === 'RPAREN') {
          advance(); // consume ')'
        } else {
          unbalancedParens++;
        }

        if (glyphToken.type === 'GLYPH_CTX') {
          foundSovereignty.O = true;
          origen = nodeProps.defaultArg || nodeProps.nombre || nodeProps.ctx || 'AETHER.System.Core';
          children.push({
            type: 'HeaderBlock',
            name: '𝚯_Ctx (Context)',
            ctx: origen,
            origen,
            line: glyphToken.line
          });
        } else if (glyphToken.type === 'GLYPH_AUTH') {
          foundSovereignty.A = true;
          contenido = nodeProps.contenido || nodeProps.payload || nodeProps.defaultArg || 'AETHER Core Payload';
          autor = nodeProps.autor || nodeProps.signer || 'System_Architect';
          children.push({
            type: 'HeaderBlock',
            name: '𝚯_Auth (Author)',
            auth: { contenido, autor },
            alma: { contenido, autor },
            line: glyphToken.line
          });
        } else if (glyphToken.type === 'GLYPH_COST') {
          foundSovereignty.P = true;
          valorNominal = nodeProps.valor || nodeProps.cycles || nodeProps.defaultArg || '1000.00';
          const tipo = nodeProps.tipo || nodeProps.unit || 'ComputeCredits';
          children.push({
            type: 'HeaderBlock',
            name: '𝚯_Cost (Compute)',
            cost: { valor: valorNominal, tipo },
            poder: { valor: valorNominal, tipo },
            line: glyphToken.line
          });
        } else if (glyphToken.type === 'GLYPH_HASH') {
          foundSovereignty.S = true;
          sello = nodeProps.defaultArg || nodeProps.hash || '[0x7FEE26DBFF29]';
          children.push({
            type: 'HeaderBlock',
            name: '𝚯_Hash (HashSeal)',
            hash: sello,
            sello,
            line: glyphToken.line
          });
        } else if (glyphToken.type === 'GLYPH_SYNC') {
          foundSovereignty.T = true;
          disparador = nodeProps.disparador || nodeProps.trigger || nodeProps.defaultArg || 'NOW';
          children.push({
            type: 'HeaderBlock',
            name: '𝚯_Sync (Timestamp)',
            sync: { disparador },
            tiempo: { disparador },
            line: glyphToken.line
          });
        }

        continue;
      }

      // Handle Primitive Calls & Operator Expressions
      if (head.type === 'PRIMITIVE' || head.type === 'GLYPH_OPERATOR') {
        const primTok = advance()!;
        const action = primTok.value;
        const args: Record<string, any> = {};

        while (idx < tokens.length && peek()?.type !== 'RPAREN') {
          const argTok = advance();
          if (!argTok) break;

          if (argTok.type === 'KEYWORD') {
            const key = argTok.value.replace(/^:/, '');
            const valTok = advance();
            if (valTok) {
              args[key] = valTok.value;
            }
          } else if (argTok.type === 'STRING' || argTok.type === 'IDENTIFIER' || argTok.type === 'NUMBER') {
            args['target'] = argTok.value;
          }
        }

        if (peek()?.type === 'RPAREN') {
          advance(); // consume ')'
        } else {
          unbalancedParens++;
        }

        primitiveCalls.push({ action, args, line: primTok.line });
        children.push({
          type: 'PrimitiveCall',
          action,
          args,
          line: primTok.line
        });
        continue;
      }

      // Fallback for general expressions inside parens
      advance();
      while (idx < tokens.length && peek()?.type !== 'RPAREN') {
        advance();
      }
      if (peek()?.type === 'RPAREN') {
        advance();
      } else {
        unbalancedParens++;
      }
      continue;
    }

    advance();
  }

  const missingSovereigntyGlyphs: string[] = [];
  if (!foundSovereignty.O) missingSovereigntyGlyphs.push('𝚯_Ctx (Context)');
  if (!foundSovereignty.A) missingSovereigntyGlyphs.push('𝚯_Auth (Author)');
  if (!foundSovereignty.P) missingSovereigntyGlyphs.push('𝚯_Cost (Compute)');
  if (!foundSovereignty.S) missingSovereigntyGlyphs.push('𝚯_Hash (HashSeal)');
  if (!foundSovereignty.T) missingSovereigntyGlyphs.push('𝚯_Sync (Timestamp)');

  const sovereigntyValidated = missingSovereigntyGlyphs.length === 0 && unbalancedParens === 0;

  const ast: ASTNode = {
    type: 'Program',
    name: 'AETHER-DSL Program AST',
    children,
    isValidSovereignty: sovereigntyValidated,
    ctx: origen,
    origen,
    auth: { contenido, autor },
    alma: { contenido, autor },
    cost: { valor: valorNominal },
    poder: { valor: valorNominal },
    hash: sello,
    sello,
    sync: { disparador },
    tiempo: { disparador }
  };

  return {
    ast,
    sovereigntyValidated,
    missingSovereigntyGlyphs,
    unbalancedParens,
    origen,
    autor,
    contenido,
    valorNominal,
    sello,
    disparador,
    primitiveCalls
  };
}
