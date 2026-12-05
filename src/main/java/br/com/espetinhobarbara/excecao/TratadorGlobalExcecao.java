package br.com.espetinhobarbara.excecao;

import br.com.espetinhobarbara.dto.ErroRespostaDTO;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class TratadorGlobalExcecao {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErroRespostaDTO> tratarValidacaoBean(MethodArgumentNotValidException ex, HttpServletRequest request) {
        FieldError fieldError = ex.getBindingResult().getFieldErrors().stream().findFirst().orElse(null);
        String mensagem = fieldError != null ? fieldError.getDefaultMessage() : "Dados inválidos.";
        return resposta(HttpStatus.BAD_REQUEST, mensagem, request.getRequestURI());
    }

    @ExceptionHandler(ValidacaoNegocioException.class)
    public ResponseEntity<ErroRespostaDTO> tratarValidacaoNegocio(ValidacaoNegocioException ex, HttpServletRequest request) {
        return resposta(HttpStatus.BAD_REQUEST, ex.getMessage(), request.getRequestURI());
    }

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<ErroRespostaDTO> tratarNaoEncontrado(RecursoNaoEncontradoException ex, HttpServletRequest request) {
        return resposta(HttpStatus.NOT_FOUND, ex.getMessage(), request.getRequestURI());
    }

    @ExceptionHandler(ConflitoNegocioException.class)
    public ResponseEntity<ErroRespostaDTO> tratarConflito(ConflitoNegocioException ex, HttpServletRequest request) {
        return resposta(HttpStatus.CONFLICT, ex.getMessage(), request.getRequestURI());
    }

    @ExceptionHandler(NaoAutorizadoException.class)
    public ResponseEntity<ErroRespostaDTO> tratarNaoAutorizado(NaoAutorizadoException ex, HttpServletRequest request) {
        return resposta(HttpStatus.UNAUTHORIZED, ex.getMessage(), request.getRequestURI());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErroRespostaDTO> tratarArgumentoInvalido(IllegalArgumentException ex, HttpServletRequest request) {
        return resposta(HttpStatus.BAD_REQUEST, ex.getMessage(), request.getRequestURI());
    }

    private ResponseEntity<ErroRespostaDTO> resposta(HttpStatus status, String mensagem, String caminho) {
        ErroRespostaDTO erro = new ErroRespostaDTO(LocalDateTime.now(), status.value(), status.getReasonPhrase(), mensagem, caminho);
        return ResponseEntity.status(status).body(erro);
    }
}
