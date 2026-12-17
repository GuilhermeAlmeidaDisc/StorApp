
import 'package:flutter/material.dart';
import '../core/cores.dart';

class FavoritosCliente extends StatelessWidget {
  const FavoritosCliente({super.key});

  @override
  Widget build(BuildContext context) {
    final profissionais = [
      ['Carlos Oliveira', 'Eletricista', '4.9'],
      ['Mariana Souza', 'Manicure', '4.8'],
      ['João Pedro', 'Encanador', '4.7'],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Meus favoritos'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(15),
        itemCount: profissionais.length,
        itemBuilder: (context, index) {
          final profissional = profissionais[index];

          return Card(
            color: Colors.white,
            child: ListTile(
              leading: const CircleAvatar(
                backgroundColor: AppColors.azul,
                child: Icon(Icons.person, color: Colors.white),
              ),
              title: Text(profissional[0]),
              subtitle: Text(
                '${profissional[1]} • ⭐ ${profissional[2]}',
              ),
              trailing: IconButton(
                icon: const Icon(Icons.favorite, color: AppColors.laranja),
                onPressed: () {},
              ),
            ),
          );
        },
      ),
    );
  }
}
