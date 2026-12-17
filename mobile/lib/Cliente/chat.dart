
import 'package:flutter/material.dart';
import '../core/cores.dart';

class ChatCliente extends StatefulWidget {
  const ChatCliente({super.key});

  @override
  State<ChatCliente> createState() => _ChatClienteState();
}

class _ChatClienteState extends State<ChatCliente> {
  final mensagemController = TextEditingController();

  final mensagens = <Map<String, String>>[
    {'texto': 'Olá! Como posso ajudar?', 'tipo': 'profissional'},
    {'texto': 'Gostaria de confirmar o serviço.', 'tipo': 'cliente'},
  ];

  void enviarMensagem() {
    if (mensagemController.text.trim().isEmpty) return;

    setState(() {
      mensagens.add({
        'texto': mensagemController.text.trim(),
        'tipo': 'cliente',
      });
      mensagemController.clear();
    });
  }

  @override
  void dispose() {
    mensagemController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
        title: const Row(
          children: [
            CircleAvatar(
              backgroundColor: Colors.white,
              child: Icon(Icons.person, color: AppColors.azul),
            ),
            SizedBox(width: 10),
            Text('Carlos Oliveira'),
          ],
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(15),
              itemCount: mensagens.length,
              itemBuilder: (context, index) {
                final mensagem = mensagens[index];
                final souEu = mensagem['tipo'] == 'cliente';

                return Align(
                  alignment: souEu
                      ? Alignment.centerRight
                      : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(14),
                    constraints: const BoxConstraints(maxWidth: 280),
                    decoration: BoxDecoration(
                      color: souEu ? AppColors.azul : Colors.white,
                      borderRadius: BorderRadius.circular(15),
                    ),
                    child: Text(
                      mensagem['texto']!,
                      style: TextStyle(
                        color: souEu ? Colors.white : AppColors.texto,
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
          Container(
            padding: const EdgeInsets.all(12),
            color: Colors.white,
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: mensagemController,
                    decoration: const InputDecoration(
                      hintText: 'Digite sua mensagem...',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
                IconButton(
                  onPressed: enviarMensagem,
                  icon: const Icon(Icons.send, color: AppColors.laranja),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
