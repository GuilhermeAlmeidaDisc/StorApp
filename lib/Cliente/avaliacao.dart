
import 'package:flutter/material.dart';
import '../core/cores.dart';

class AvaliacaoCliente extends StatefulWidget {
  const AvaliacaoCliente({super.key});

  @override
  State<AvaliacaoCliente> createState() => _AvaliacaoClienteState();
}

class _AvaliacaoClienteState extends State<AvaliacaoCliente> {
  int estrelas = 5;
  final comentario = TextEditingController();

  @override
  void dispose() {
    comentario.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Avaliar profissional'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(22),
        child: Column(
          children: [
            const CircleAvatar(
              radius: 45,
              backgroundColor: AppColors.azul,
              child: Icon(Icons.person, size: 50, color: Colors.white),
            ),
            const SizedBox(height: 15),
            const Text(
              'Carlos Oliveira',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),
            const Text('Como foi sua experiência?'),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(5, (index) {
                return IconButton(
                  onPressed: () {
                    setState(() => estrelas = index + 1);
                  },
                  icon: Icon(
                    index < estrelas ? Icons.star : Icons.star_border,
                    color: AppColors.laranja,
                    size: 38,
                  ),
                );
              }),
            ),
            Text('$estrelas de 5 estrelas'),
            const SizedBox(height: 20),
            TextField(
              controller: comentario,
              maxLines: 4,
              decoration: const InputDecoration(
                labelText: 'Escreva um comentário',
                border: OutlineInputBorder(),
                filled: true,
                fillColor: Colors.white,
              ),
            ),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.laranja,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.all(16),
                ),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Avaliação demonstrativa enviada!'),
                    ),
                  );
                },
                child: const Text('Enviar avaliação'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
