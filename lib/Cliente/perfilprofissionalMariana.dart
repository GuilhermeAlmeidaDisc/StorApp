
import 'package:flutter/material.dart';
import '../core/cores.dart';

class PerfilProfissionalMariana extends StatelessWidget {
  const PerfilProfissionalMariana({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Perfil profissional'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const CircleAvatar(
            radius: 55,
            backgroundColor: AppColors.azul,
            child: Icon(Icons.person, size: 65, color: Colors.white),
          ),
          const SizedBox(height: 15),
          const Text(
            'Mariana Souza',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const Text(
            'Designer Unhas ',
            textAlign: TextAlign.center,
            style: TextStyle(color: AppColors.textoSuave),
          ),
          const SizedBox(height: 15),
          const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.star, color: AppColors.laranja),
              Text(' 4.8  |  94 avaliações'),
            ],
          ),
          const SizedBox(height: 25),
          const Text(
            'Sobre o profissional',
            style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          const Text(
            'Profissional especializado em Desinger de unhas, '
            'Cuido das unhas tanto manicure quanto pedicure',
          ),
          const SizedBox(height: 25),
          const Text(
            'Serviços oferecidos',
            style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
          ),
          Card(
            child: ListTile(
              leading: const Icon(Icons.electrical_services,
                  color: AppColors.laranja),
              title: const Text('Manicure e Pedicure'),
              subtitle: const Text('A partir de R\$ 30,00'),
              trailing: const Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () {
                Navigator.pushNamed(context, '/Cliente/detalhes');
              },
            ),
          ),
          const SizedBox(height: 20),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(16),
            ),
            onPressed: () {
              Navigator.pushNamed(context, '/Cliente/solicitacaoservico');
            },
            child: const Text('Contratar profissional'),
          ),
        ],
      ),
    );
  }
}
