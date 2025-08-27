export const Documents = async () => {

  const descriptionWebhook = `
  Este endpoint recebe as mensagens retornadas por contatos, quando são enviadas pela api do sistema e o webhook estiver devidamente cadastrado.\n
  Para utilizar a api você precisa acessar o sistema ir até o
Menu Principal > ADMINISTRAÇÃO > API > MENU > TOKEN PARA API.\n
Clicar e verificar se a configuração do webhook está correta.
  `
  const descriptionOk = `Para fazer a confirmação e fechar o ticket, caso os dados tenham sido processados com sucesso, você precisa retornar o status 200 com o JSON a baixo\n 
  Caso os dados não tenham sido processados com sucesso, você precisa retornar o status 400 com o JSON a baixo e o ticket será aberto na fila de tickets, para tratamento manual`

  let swaggerObject = {
    openapi: "3.0.0",
    info: {
      title: `Endereço da api: ${process.env.BACKEND_URL}`,
      //version: "1.0.0",
      description: `Para utilizar a api você precisa acessar o sistema ir até o    
      Menu Principal > ADMINISTRAÇÃO > API > MENU > TOKEN PARA API.  
      Clicar em CRIAR TOKEN   
      Crie o token e configure os parametros nesessarios
      Após a criação do token você pode testar a api utilizando a documentação a baixo
      `
    },
    servers: [
      {
        url: `${process.env.BACKEND_URL}`
      }
    ],
    paths: {
      "/api/messages/send": {
        post: {
          summary: "Envia uma mensagem de texto",
          description: "Endpoint para enviar uma mensagem de texto via api ",
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    number: {
                      type: "string",
                      description: "Aqui vai o numero do contato para quem deseja enviar a mensagem",
                      example: "5547984080056"
                    },
                    name: {
                      type: "string",
                      description: "Aqui vai o nome do contato para quem deseja enviar a mensagem",
                      example: "João da Silva"
                    },
                    body: {
                      type: "string",
                      description: "Aqui vai o texto da mensagem que deseja enviar",
                      example: "Sou o texto enviado atravez da API"
                    }
                  },
                  required: ["contactNumber", "body"]
                }
              }
            }
          },
          responses: {
            200: {
              description: "Mensagem enviada com sucesso",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      contact: {
                        type: "object",
                        properties: {
                          name: {
                            type: "string",
                            example: "João da Silva"
                          },
                          number: {
                            type: "string",
                            example: "556490006666"
                          }
                        }
                      },
                      message: {
                        type: "object",
                        properties: {
                          body: {
                            type: "string",
                            example: "*📩 Envio automático:*\nSou o texto enviado através da API"
                          },
                          id: {
                            type: "string",
                            example: "3EB021E601B1E2198E00D2"
                          },
                          fileName: {
                            type: "string",
                            example: ""
                          }
                        }
                      },
                      ticket: {
                        type: "object",
                        properties: {
                          id: {
                            type: "string",
                            example: "76d04f4a-aef2-4d16-a8b7-4a552f00c3eb"
                          },
                          url: {
                            type: "string",
                            example: `${process.env.BACKEND_URL}/tickets/76d04f4a-aef2-4d16-a8b7-4a552f00c3eb`
                          },
                          status: {
                            type: "string",
                            example: "closed"
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            400: {
              description: "Requisição inválida"
            },
            401: {
              description: "Não autorizado"
            },
            500: {
              description: "Erro interno do servidor"
            }
          },
          security: [
            {
              BearerAuth: []
            }
          ],
          servers: [
            {
              url: process.env.BACKEND_URL
            }
          ],
          tags: ["Mensagens"]
        }
      },
      "/api/messages/send ": {
        post: {
          summary: "Envia uma mensagem com mídia",
          description: "Endpoint para enviar uma mensagem com mídia via API",
          requestBody: {
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  properties: {
                    number: {
                      type: "string",
                      description: "Aqui vai o numero do contato para quem deseja enviar a mensagem",
                      example: "5547984080056"
                    },
                    name: {
                      type: "string",
                      description: "Aqui vai o nome do contato para quem deseja enviar a mensagem",
                      example: "João da Silva"
                    },
                    medias: {
                      type: "string",
                      description: "Aqui vai sua mídia",
                      format: "binary"
                    },
                    body: {
                      type: "string",
                      description: "Aqui vai o caption da mensagem para documentos, imagens e videos exceto para audios",
                      example: "Enviado via API"
                    }
                  },
                  required: ["number", "medias"]
                }
              }
            }
          },
          responses: {
            200: {
              description: "Mensagem com mídia enviada com sucesso",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      contact: {
                        type: "object",
                        properties: {
                          name: {
                            type: "string",
                            example: "João da Silva"
                          },
                          number: {
                            type: "string",
                            example: "556490006666"
                          }
                        }
                      },
                      message: {
                        type: "object",
                        properties: {
                          body: {
                            type: "string",
                            example: "*📩 Envio automático:*\nSou o texto enviado através da API"
                          },
                          id: {
                            type: "string",
                            example: "3EB021E601B1E2198E00D2"
                          },
                          fileName: {
                            type: "string",
                            example: ""
                          }
                        }
                      },
                      ticket: {
                        type: "object",
                        properties: {
                          id: {
                            type: "string",
                            example: "76d04f4a-aef2-4d16-a8b7-4a552f00c3eb"
                          },
                          url: {
                            type: "string",
                            example: `${process.env.BACKEND_URL}/tickets/76d04f4a-aef2-4d16-a8b7-4a552f00c3eb`
                          },
                          status: {
                            type: "string",
                            example: "closed"
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            400: {
              description: "Requisição inválida"
            },
            401: {
              description: "Não autorizado"
            },
            500: {
              description: "Erro interno do servidor"
            }
          },
          security: [
            {
              BearerAuth: []
            }
          ],
          servers: [
            {
              url: process.env.BACKEND_URL
            }
          ],
          tags: ["Mensagens"]
        }
      },
      "/webhook": {
        post: {
          summary: "Receber webhook de retorno de mensagens enviadas pela api",
          description: descriptionWebhook,
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    contact: {
                      type: "object",
                      properties: {
                        name: {
                          type: "string",
                          example: "John Doe"
                        },
                        number: {
                          type: "string",
                          example: "+1234567890"
                        }
                      },
                      required: ["name", "number"]
                    },
                    message: {
                      type: "object",
                      properties: {
                        body: {
                          type: "string",
                          example: "Mensagem de exemplo"
                        }
                      },
                      required: ["body"]
                    },
                    ticket: {
                      type: "object",
                      properties: {
                        id: {
                          type: "string",
                          example: "uuid-do-ticket"
                        },
                        url: {
                          type: "string",
                          example: "https://frontend.com/tickets/uuid-do-ticket"
                        },
                        status: {
                          type: "string",
                          example: "open"
                        }
                      },
                      required: ["id", "url", "status"]
                    }
                  },
                  required: ["contact", "message", "ticket"]
                }
              }
            }
          },
          responses: {
            200: {
              description: descriptionOk,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      ticket: {
                        type: "object",
                        properties: {
                          status: {
                            type: "string",
                            example: "closed"
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            400: {
              description: "Requisição inválida",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      status: {
                        type: "string",
                        example: "error"
                      },
                      message: {
                        type: "string",
                        example: "Dados inválidos fornecidos"
                      }
                    }
                  }
                }
              }
            }
          },
          tags: ["Webhook"]
        }
      }
    },
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    tags: [
      {
        name: "Mensagens"
      },
      {
        name: "Webhook" // Adicionando a tag para webhook
      }
    ]
  };

  return swaggerObject;
};