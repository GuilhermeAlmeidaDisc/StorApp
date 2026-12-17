
import 'package:flutter/material.dart';
import '../core/cores.dart';

class ChatProfissional extends StatefulWidget {
  const ChatProfissional({super.key});

  @override
  State<ChatProfissional> createState() => _ChatProfissionalState();
}

class _ChatProfissionalState extends State<ChatProfissional> {
  final mensagem = TextEditingController();

  final mensagens = <Map<String, String>>[
    {'texto': 'Olá! Você consegue realizar o serviço amanhã?', 'tipo': 'cliente'},
    {'texto': 'Olá! Sim, tenho disponibilidade.', 'tipo': 'profissional'},
  ];

  void enviarMensagem() {
    if (mensagem.text.trim().isEmpty) return;

    setState(() {
      mensagens.add({
        'texto': mensagem.text.trim(),
        'tipo': 'profissional',
      });
      mensagem.clear();
    });
  }

  @override
  void dispose() {
    mensagem.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
        title: const Row(
          children: [
            CircleAvatar(
              child: Icon(Icons.person),
            ),
            SizedBox(width: 10),
            Text('Maria Oliveira'),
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
                final item = mensagens[index];
                final souEu = item['tipo'] == 'profissional';

                return Align(
                  alignment: souEu
                      ? Alignment.centerRight
                      : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.symmetric(vertical: 6),
                    padding: const EdgeInsets.all(12),
                    constraints: const BoxConstraints(maxWidth: 280),
                    decoration: BoxDecoration(
                      color: souEu ? AppColors.azul : Colors.white,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      item['texto']!,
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
            color: Colors.white,
            padding: const EdgeInsets.all(10),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: mensagem,
                    decoration: const InputDecoration(
                      hintText: 'Digite uma mensagem...',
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
