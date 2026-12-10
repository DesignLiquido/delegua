import { InterpretadorInterface } from '../interfaces';
import { RetornoQuebra } from '../quebras';
import { ObjetoDeleguaClasse } from './estruturas/objeto-delegua-classe';

/**
 * Converte um valor, já resolvido, para texto. Para objetos de classes de
 * Delégua, usa o método `paraTexto()` da classe, se existir. É a conversão
 * usada por `escreva`, pela interpolação de textos, pela concatenação com
 * texto e por `texto()` (issue #1509).
 * @param {InterpretadorInterface} interpretador O interpretador.
 * @param {unknown} valor O valor já resolvido.
 * @returns {Promise<string>} A representação do valor como texto.
 */
export async function paraTextoComMetodoDeClasse(
    interpretador: InterpretadorInterface,
    valor: unknown
): Promise<string> {
    if (valor instanceof ObjetoDeleguaClasse) {
        const metodoParaTexto = valor.classe.encontrarMetodo('paraTexto');
        if (metodoParaTexto) {
            const funcaoBound = metodoParaTexto.funcaoPorMetodoDeClasse(valor);
            let retornoParaTexto = await funcaoBound.chamar(interpretador, []);
            // O retorno de `chamar` pode vir envelopado como resultado parcial,
            // contendo um `RetornoQuebra`.
            if (retornoParaTexto?.valorRetornado instanceof RetornoQuebra) {
                retornoParaTexto = retornoParaTexto.valorRetornado.valor;
            }

            return interpretador.paraTexto(interpretador.resolverValor(retornoParaTexto));
        }
    }

    return interpretador.paraTexto(valor);
}
