import { AtribuicaoMultipla, Literal, Variavel } from '../../fontes/construtos';
import { FormatadorDelegua } from '../../fontes/formatadores';
import { TradutorMermaidJs } from '../../fontes/tradutores';
import tiposDeSimbolos from '../../fontes/tipos-de-simbolos/delegua';
import { criarSimbolo } from './ajudantes';

describe('AtribuicaoMultipla (issue #1508)', () => {
    const criarAtribuicao = () =>
        new AtribuicaoMultipla(
            -1,
            [new Variavel(-1, criarSimbolo('a')), new Variavel(-1, criarSimbolo('b'))],
            [new Literal(-1, 1, 10, 'número'), new Literal(-1, 1, 'x', 'texto')],
            criarSimbolo('=', tiposDeSimbolos.IGUAL)
        );

    it('gera paraTexto e paraTextoSaida', () => {
        const atribuicao = criarAtribuicao();

        expect(atribuicao.paraTexto()).toContain('atribuição-múltipla');
        expect(atribuicao.paraTextoSaida()).toBe('a, b = 10, "x"');
    });

    it('é aceita por visitante que implementa a atribuição múltipla', () => {
        const formatador = new FormatadorDelegua('\n');

        expect(() => criarAtribuicao().aceitar(formatador)).not.toThrow();
    });

    it('visitante sem suporte a atribuição múltipla gera erro claro', () => {
        // O método de visita é opcional na interface: visitantes de outros
        // pacotes, como formatadores de dialetos, podem não implementá-lo.
        const tradutor = new TradutorMermaidJs();

        expect(() => criarAtribuicao().aceitar(tradutor)).toThrow(
            'Atribuição múltipla não é suportada por TradutorMermaidJs.'
        );
    });
});
