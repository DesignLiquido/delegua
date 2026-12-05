import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';
import { Literal, FuncaoConstruto } from '../../fontes/construtos';
import { Classe, Const, FuncaoDeclaracao, Var } from '../../fontes/declaracoes';
import { SimboloInterface } from '../../fontes/interfaces';
import { Lexador } from '../../fontes/lexador';

class AvaliadorSintaticoExposto extends AvaliadorSintatico {
    public ehTipo(nome: string): boolean {
        return this.ehTipoDefinidoEmCodigo(nome);
    }
}

function simbolo(lexema: string): SimboloInterface {
    return {
        tipo: 'IDENTIFICADOR',
        lexema,
        literal: null,
        linha: 1,
        hashArquivo: -1,
    } as SimboloInterface;
}

describe('Avaliador sintático: tipos definidos em código', () => {
    it('trata classes e classes em declaração como tipos', () => {
        const avaliador = new AvaliadorSintaticoExposto();
        avaliador.tiposDefinidosEmCodigo['Ponto'] = new Classe(simbolo('Ponto'), [], [], []);
        avaliador.tiposDefinidosEmCodigo['EmDeclaracao'] = {} as any;

        expect(avaliador.ehTipo('Ponto')).toBe(true);
        expect(avaliador.ehTipo('EmDeclaracao')).toBe(true);
        expect(avaliador.ehTipo('Ausente')).toBe(false);
    });

    it('não trata funções, variáveis e constantes registradas por ferramentas como tipos', () => {
        const avaliador = new AvaliadorSintaticoExposto();
        avaliador.tiposDefinidosEmCodigo['analisar'] = new FuncaoDeclaracao(
            simbolo('analisar'),
            new FuncaoConstruto(-1, 1, [], [], 'texto'),
            'texto'
        );
        avaliador.tiposDefinidosEmCodigo['versao'] = new Var(
            simbolo('versao'),
            new Literal(-1, 1, '1.0')
        );
        avaliador.tiposDefinidosEmCodigo['LIMITE'] = new Const(
            simbolo('LIMITE'),
            new Literal(-1, 1, 10)
        );

        expect(avaliador.ehTipo('analisar')).toBe(false);
        expect(avaliador.ehTipo('versao')).toBe(false);
        expect(avaliador.ehTipo('LIMITE')).toBe(false);
    });

    it('continua tipando instâncias de classes declaradas no próprio arquivo', async () => {
        const lexador = new Lexador();
        const avaliador = new AvaliadorSintatico();
        const retornoLexador = lexador.mapear(['classe Ponto {', '}', 'var p = Ponto()'], -1);
        const retorno = await avaliador.analisar(retornoLexador, -1);

        expect(retorno.erros).toEqual([]);
        const declaracaoP = retorno.declaracoes.find((d: any) => d.simbolo?.lexema === 'p') as Var;
        expect(declaracaoP.tipo).toBe('Ponto');
    });
});
