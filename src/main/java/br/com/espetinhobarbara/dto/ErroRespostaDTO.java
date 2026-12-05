package br.com.espetinhobarbara.dto;

import java.time.LocalDateTime;

public record ErroRespostaDTO(LocalDateTime dataHora, int status, String erro, String mensagem, String caminho) {
}
