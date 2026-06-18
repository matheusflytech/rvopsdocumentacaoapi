export const DOC_DATA = {
  meta: {
    project: "Maria Pia Casa",
    platform: "Rvops",
    responsible: "Matheus",
    date: "17/06/2026",
    status: "Em andamento",
  },
  sections: [
    {
      id: "credenciais",
      num: 1,
      title: "Credenciais e Acessos",
      icon: "🔑",
      subsections: [
        {
          title: "Rvops CRM",
          cards: [
            { label: "Client ID", value: "8a010884", mono: true },
            { label: "Auth Header", value: "ELOZ-APIKEY", mono: true },
            { label: "API Key", value: "EL.loLRwg-Q2xYwlU0yzC7qf67d.5bcre75D8ylntmhtsm6AN4_e77wh_xn5", mono: true, full: true },
            { label: "Base URL", value: "https://app.rvops.com.br/8a010884/api/v1/", mono: true, full: true },
          ]
        },
        {
          title: "Nuvemshop",
          cards: [
            { label: "Store ID", value: "7580893", mono: true },
            { label: "User-Agent", value: "RVOPS-IA (marketing@mariapiacasa.com)", mono: true },
            { label: "Token", value: "d829df083bb702a1658bfbccdaf7b58ff461bbab", mono: true, full: true },
            { label: "Base URL", value: "https://api.nuvemshop.com.br/v1/7580893/", mono: true, full: true },
          ]
        },
        {
          title: "Tiny OList",
          cards: [
            { label: "Webhook Vendas", value: "…/webhook/mariapiacasavendas", mono: true },
            { label: "Webhook Rastreio", value: "…/webhook/mariapiacasapedidosenviados", mono: true },
          ]
        },
        {
          title: "API Spread Chat (Operadores)",
          cards: [
            { label: "Endpoint", value: "POST /panel/api/operator/list", mono: true },
            { label: "Server", value: "server.spread.chat", mono: true },
          ]
        },
      ]
    },
    {
      id: "pipelines",
      num: 2,
      title: "Pipelines e Etapas",
      icon: "🔀",
      subsections: [
        {
          title: "B2C — Consumidor Final (Pipeline Principal)",
          table: {
            headers: ["Etapa", "ID", "Prob.", "Observação"],
            rows: [
              ["Qualificacao", "22", "10%", "Entrada de novos leads"],
              ["Em Conversa", "25", "20%", "Atendimento ativo"],
              ["Proposta Enviada", "28", "40%", "Aguardando retorno"],
              ["Em Negociacao", "31", "60%", "Negociação em andamento"],
              ["Pagamento Pendente", "34", "80%", "Tiny: aberto / aprovado"],
              ["Ganho", "37", "Fechado", "Tiny: enviado / entregue / faturado"],
              ["Sem Resposta - Reativacao", "40", "20%", "Campanha D+30/60/90"],
              ["Perdido", "43", "Perdido", "Exige motivo de perda"],
            ]
          }
        },
        {
          title: "Demais Pipelines",
          cards: [
            { label: "Pipeline 2", value: "Profissionais — Arq, Design, Projetistas" },
            { label: "Pipeline 3", value: "Corporativo — Empresas, Hotelaria, Hospitalidade" },
            { label: "Pipeline 4", value: "Atacado — Revenda" },
          ]
        },
      ]
    },
    {
      id: "mapeamento",
      num: 3,
      title: "Mapeamento Tiny → Rvops",
      icon: "🗺️",
      subsections: [
        {
          title: "codigoSituacao → Stage ID",
          table: {
            headers: ["codigoSituacao", "Descrição", "Etapa Rvops", "Stage ID"],
            rows: [
              ["aberto", "Pedido criado no ERP", "Pagamento Pendente", "34"],
              ["aprovado", "Pagamento confirmado", "Pagamento Pendente", "34"],
              ["preparando_envio", "NF gerada / separação iniciada", "Ganho", "37"],
              ["faturado", "Nota fiscal autorizada", "Ganho", "37"],
              ["pronto_para_envio", "Pronto para postagem", "Ganho", "37"],
              ["enviado", "Rastreio enviado ao cliente", "Ganho", "37"],
              ["entregue", "Pedido entregue", "Ganho", "37"],
            ]
          }
        }
      ]
    },
    {
      id: "propriedades",
      num: 4,
      title: "Propriedades Criadas",
      icon: "🏷️",
      subsections: [
        {
          title: "Deal — Criadas via n8n (13 propriedades)",
          table: {
            headers: ["Campo", "Tipo", "Descrição"],
            rows: [
              ["id_venda_tiny", "text", "ID da venda no Tiny ERP"],
              ["numero_do_pedido1", "text", "Número sequencial do pedido"],
              ["situacao_tiny", "text", "Código da situação (ex: enviado)"],
              ["descricao_da_situacao", "text", "Descrição legível da situação"],
              ["id_nota_fiscal_tiny", "text", "ID da nota fiscal no Tiny"],
              ["forma_de_envio", "text", "Forma de envio do pedido"],
              ["codigo_de_rastreio", "text", "Código de rastreio da transportadora"],
              ["url_de_rastreio", "text", "URL de rastreio do pedido"],
              ["forma_de_frete", "text", "Modalidade de frete utilizada"],
              ["transportadora", "text", "Nome da transportadora"],
              ["data_do_pedido", "date", "Data de criação do pedido no Tiny"],
              ["data_de_envio_da_proposta", "date", "Data em que a proposta foi enviada"],
              ["valor_final_acordado", "number", "Valor final negociado e acordado"],
            ]
          }
        },
        {
          title: "Deal — Select (criar manualmente via UI · Settings → Properties → Businesses)",
          table: {
            headers: ["Campo", "Tipo"],
            rows: [
              ["tipo_de_negocio", "select"],
              ["faixa_de_orcamento", "select"],
              ["prazo_desejado", "select"],
              ["condicao_oferecida", "select"],
              ["motivo_de_ganho", "select"],
              ["concorrente", "select"],
            ]
          }
        },
        {
          title: "Contato — Criadas via n8n",
          table: {
            headers: ["Campo", "Tipo", "Descrição"],
            rows: [
              ["id_contato_tiny", "text", "ID do contato no Tiny ERP"],
              ["cpf_cnpj_tiny", "text", "CPF ou CNPJ do cliente vindo do Tiny"],
            ]
          }
        },
        {
          title: "Operadores do Setor Comercial",
          table: {
            headers: ["Nome", "Email", "CRM Owner ID"],
            rows: [
              ["Caroline Lima", "caroline@mariapiacasa.com", "10"],
              ["Marlene Carvalho", "sac5@mariapiacasa.com", "16"],
              ["Stephani Barbosa", "sac6@mariapiacasa.com", "19"],
            ]
          }
        },
      ]
    },
    {
      id: "bot",
      num: 5,
      title: "Bot WhatsApp",
      icon: "💬",
      subsections: [
        {
          title: "Fluxo Principal",
          flow: [
            { text: "Start point — entrada de nova mensagem WhatsApp" },
            { text: "Criar/Atualizar contato" },
            { text: "[Condicional] @Bloquear Contato = sim  →  Encerrar conversa" },
            { text: "[Webhook n8n] mariapiacasa-operator-online — verifica atendente disponível", note: "Erro → Agente de IA como fallback" },
            { text: "[Condicional] @operador_online = true" },
            { indent: true, text: "SIM: verifica @contact_deal_exists — tem deal → Transferir @comercial / sem deal → Criar negócio → Transferir @comercial", color: "green" },
            { indent: true, text: "NÃO: verifica @contact_exists — tem contato → Agente de IA / sem contato → Criar negócio → Agente de IA", color: "muted" },
          ]
        }
      ]
    },
    {
      id: "agente",
      num: 6,
      title: "Agente de IA",
      icon: "🤖",
      subsections: [
        {
          title: "Configuração",
          table: {
            headers: ["Campo", "Valor"],
            rows: [
              ["Nome", "Assistente Virtual Maria Pia Casa"],
              ["Forma de Comunicação", "Consultivo e Acolhedor"],
              ["Objetivo", "Atender clientes fora do horário comercial via WhatsApp"],
            ]
          }
        },
        {
          title: "Estágios da Conversa",
          table: {
            headers: ["#", "Estágio"],
            rows: [
              ["1", "Apresentação"],
              ["2", "Entendimento da necessidade"],
              ["3", "Consulta e resposta"],
              ["4", "Encerramento e passagem para vendedora"],
            ]
          }
        },
        {
          title: "Habilidades Configuradas",
          workflows: [
            { name: "Buscar produto no catálogo", path: "Nuvem Shop / Busca de Produto", desc: "Acionada quando cliente pergunta sobre produto, categoria, móvel ou item específico da loja." },
            { name: "Consultar status de pedido", path: "Nuvem Shop / Status de Pedido", desc: "Busca por CPF ou número do pedido — solicitar apenas UM dos dois, sem exigir ambos." },
            { name: "Consultar cupons e promoções", path: "Nuvem Shop / Cupons Vigentes", desc: "Acionada quando cliente pergunta sobre cupom, desconto ou promoção vigente." },
          ]
        }
      ]
    },
    {
      id: "workflows",
      num: 7,
      title: "Workflows n8n",
      icon: "⚙️",
      subsections: [
        {
          title: "Publicados",
          workflows: [
            { name: "[Maria Pia Casa] - Check Operator Online", path: "POST /webhook/mariapiacasa-operator-online", desc: "Chama API Spread Chat e filtra operadores com sector.name = 'Comercial' + online = true. Retorna hasOnlineOperator: true|false." },
            { name: "[Maria Pia Casa] - Tiny Vendas → Rvops", path: "POST /webhook/mariapiacasavendas", desc: "Recebe webhook do Tiny. Busca contato por CPF ou nome, deal por id_venda_tiny. Atualiza ou cria deal com campos e move etapa." },
            { name: "[Maria Pia Casa] - Tiny Rastreio → Rvops", path: "POST /webhook/mariapiacasapedidosenviados", desc: "Recebe rastreio do Tiny. Atualiza: codigo_de_rastreio, url_de_rastreio, forma_de_envio, transportadora." },
            { name: "[Maria Pia Casa] - Nuvem Shop / Busca de Produto", path: "GET /products?q={termo}", desc: "Busca produtos por nome ou categoria. Retorna nome, preço, preço promocional, estoque, link e imagem." },
            { name: "[Maria Pia Casa] - Nuvem Shop / Status de Pedido", path: "POST /webhook/mariapiacasa-status-pedido", desc: "Dois modos: número do pedido ou CPF (→ customer_id → orders). Retorna últimos 3 pedidos com status, pagamento, envio e rastreio." },
            { name: "[Maria Pia Casa] - Nuvem Shop / Cupons Vigentes", path: "GET /coupons", desc: "Lista todos os cupons ativos com código, desconto, validade e condições." },
          ]
        }
      ]
    },
    {
      id: "pendencias",
      num: 8,
      title: "Itens Pendentes",
      icon: "📋",
      subsections: [
        {
          title: "Samuel (cliente)",
          pending: [
            "Configurar webhooks do Tiny OList apontando para os endpoints n8n (vendas e rastreio)",
            "Remandar endpoints da Nuvemshop para carrinho abandonado",
          ]
        },
        {
          title: "Matheus (CL)",
          pending: [
            "Criar 6 propriedades select manualmente na UI: tipo_de_negocio, faixa_de_orcamento, prazo_desejado, condicao_oferecida, motivo_de_ganho, concorrente",
            "Criar 9 segmentos no Rvops: Lead Quente B2C, Sem Resposta - Reativacao, Comprador, Alto Valor, Profissional Cadastrado, Profissional Ativo, Cliente Corporativo Ativo, Parceiro Ativo, Parceiro Inativo",
            "Configurar automações por etapa na UI do Rvops — 7 transversais + régua B2C completa",
            "Testar fluxo completo Tiny → n8n → Rvops com pedido real após Samuel configurar webhooks",
            "Montar workflow de carrinho abandonado Nuvemshop → Rvops",
          ]
        }
      ]
    },
    {
      id: "obs",
      num: 9,
      title: "Observações Técnicas",
      icon: "⚠️",
      subsections: [
        {
          title: "Regras e Padrões",
          obs: [
            { title: "Auth Header correto", text: "ELOZ-APIKEY (não 'rvops-apikey' — header incorreto causa 401)" },
            { title: "Propriedades select via API", text: "Não podem ser criadas via API. Estrutura: properties.properties.list com label/value aninhados. Criar sempre via UI." },
            { title: "Busca de contato por telefone", text: 'Sempre via POST /contacts/search-cellphone com {"value": "..."} — nunca /contacts/search com propertyName: "phone"' },
            { title: "n8n — body format", text: "Nunca usar contentType: raw. Usar specifyBody: json com jsonBody. Usar runOnceForEachItem com $input.item.json." },
            { title: "API Spread Chat — filtro de operadores", text: "Filtrar sector.name = 'Comercial' para não incluir admins (Samuel, Vitor, Francisco)." },
          ]
        }
      ]
    },
  ]
}
