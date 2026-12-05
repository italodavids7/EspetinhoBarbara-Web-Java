package br.com.espetinhobarbara.excecao;

public class ValidacaoNegocioException extends RuntimeException {
    public ValidacaoNegocioException(String mensagem) {
        super(mensagem);
    }
}
