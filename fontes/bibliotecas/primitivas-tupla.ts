import { InterpretadorInterface, PrimitivaInterface } from '../interfaces';
import { ErroEmTempoDeExecucao } from '../excecoes';
import { Tupla, TuplaN } from '../construtos';
import { construtosDaTupla, elementosDaTupla } from '../interpretador/tuplas';

export default {
    paraVetor: {
        tipoRetorno: 'vetor',
        argumentos: [],
        implementacao: (
            interpretador: InterpretadorInterface,
            tupla: Tupla | TuplaN
        ): Promise<any> => {
            const objetoTupla = interpretador.resolverValor(tupla);

            if (!(objetoTupla instanceof Tupla || objetoTupla instanceof TuplaN)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        null,
                        'A função "paraVetor" só pode ser chamada em tuplas.',
                        interpretador.linhaDeclaracaoAtual
                    )
                );
            }

            const valoresResolvidos = construtosDaTupla(objetoTupla).map((elemento) =>
                interpretador.resolverValor(elemento)
            );

            return Promise.resolve(valoresResolvidos);
        },
        assinaturaFormato: 'tupla.paraVetor()',
        documentacao: '# `tupla.paraVetor()` \n \n' + 'Converte a tupla atual em um array.',
        exemploCodigo: 'tupla.paraVetor()',
    },
    paraTexto: {
        tipoRetorno: 'texto',
        argumentos: [],
        implementacao: (
            interpretador: InterpretadorInterface,
            tupla: Tupla | TuplaN
        ): Promise<string> => {
            const objetoTupla = interpretador.resolverValor(tupla);
            return Promise.resolve(interpretador.paraTexto(objetoTupla));
        },
        assinaturaFormato: 'tupla.paraTexto()',
        documentacao:
            '# `tupla.paraTexto()` \n \n' +
            'Retorna a representação textual da tupla.' +
            '\n\n ## Exemplo de Código\n' +
            '\n\n```delegua\nvar t = (1, "a")\n' +
            'escreva(t.paraTexto()) // (1, "a")\n```',
        exemploCodigo: 'tupla.paraTexto()',
    },
    tamanho: {
        tipoRetorno: 'inteiro',
        argumentos: [],
        implementacao: (interpretador: InterpretadorInterface, tupla: Tupla): Promise<number> =>
            Promise.resolve(elementosDaTupla(tupla).length),
        assinaturaFormato: 'tupla.tamanho()',
        documentacao:
            '# `tupla.tamanho()` \n \n' +
            'Retorna a quantidade de elementos da tupla.' +
            '\n\n ## Exemplo de Código\n' +
            '\n\n```delegua\nvar t = (1, 2, 3)\n' +
            'escreva(t.tamanho()) // 3\n```',
        exemploCodigo: 'tupla.tamanho()',
    },
} as { [nome: string]: PrimitivaInterface };
