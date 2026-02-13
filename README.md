
# Cross Connection - Sistema de Reserva de Salas

Esta é uma aplicação moderna para gerenciamento e reserva de salas de reunião, desenvolvida com React e integrada à identidade visual da **Cross Connection**.

## 🚀 Como Usar a Aplicação

1.  **Navegação**: Utilize o menu superior para alternar entre o Início (lista de salas) e a Agenda Geral.
2.  **Reservar**: Na página inicial, escolha uma sala (Pequena ou Grande) e clique em "Reservar".
3.  **Agenda**: Visualize os horários já ocupados de uma sala específica clicando em "Ver Agenda".
4.  **Filtros**: Na Agenda Geral, você pode pesquisar por nome do organizador, filtrar por sala ou selecionar uma data específica no calendário interativo.

## 🛠 Integração com Backend (API)

A aplicação utiliza `Axios` para comunicação assíncrona com o backend. Para habilitar a persistência real, configure a constante `API_URL` no arquivo `App.tsx`.

### Estrutura do Objeto de Reserva

Sempre que uma reserva é criada ou recuperada, ela segue este formato JSON:

```json
{
  "id": "string (7 caracteres)",
  "roomId": "sala-pequena | sala-grande",
  "userName": "Nome do Organizador",
  "description": "Pauta da Reunião",
  "date": "YYYY-MM-DD",
  "startTime": "HH:mm",
  "endTime": "HH:mm",
  "participants": number,
  "needsPrep": boolean,
  "createdAt": "ISO String Date"
}
```

### Rotas de API Necessárias

Para o pleno funcionamento da integração, o backend deve prover os seguintes endpoints:

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/reservations` | Retorna um array com todas as reservas cadastradas. |
| `POST` | `/reservations` | Recebe o objeto de reserva no corpo da requisição e salva no banco de dados. |
| `DELETE` | `/reservations/:id` | Remove a reserva correspondente ao ID informado. |

## 🎨 Cores da Marca (Identity)

A aplicação segue rigorosamente o manual de marca disponível em `crossconection.com.br`:
-   **Primary (Navy Blue)**: `#002E5D`
-   **Secondary (Cyan)**: `#00B7F1`
-   **Background (Light Slate)**: `#F8FAFC`

---
© 2026 Cross Connection.
**Developed by Dias**
