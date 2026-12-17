
import 'package:flutter/material.dart';
import '../core/cores.dart';

class DetalhesServicoCliente extends StatelessWidget {
  const DetalhesServicoCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Detalhes do serviço'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Container(
            height: 180,
            decoration: BoxDecoration(
              color: AppColors.azul.withOpacity(.12),
              borderRadius: BorderRadius.circular(15),
            ),
            child: const Icon(
              Icons.electrical_services,
              size: 100,
              color: AppColors.azul,
            ),
          ),
          const SizedBox(height: 20),
          const Text(
            'Instalação elétrica residencial',
            style: TextStyle(fontSize: 23, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          const Text(
            'Serviço realizado por Carlos Oliveira',
            style: TextStyle(color: AppColors.textoSuave),
          ),
          const SizedBox(height: 15),
          const Text(
            'Descrição',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const Text(
            'Instalação e manutenção de tomadas, interruptores, '
            'luminárias e outros componentes elétricos.',
          ),
          const SizedBox(height: 20),
          const Text(
            'Valor inicial',
            style: TextStyle(color: AppColors.textoSuave),
          ),
          const Text(
            'R\$ 100,00',
            style: TextStyle(
              fontSize: 27,
              fontWeight: FontWeight.bold,
              color: AppColors.laranja,
            ),
          ),
          const SizedBox(height: 25),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(16),
            ),
            onPressed: () {
              Navigator.pushNamed(context, '/Cliente/solicitacaoservico');
            },
            child: const Text('Solicitar serviço'),
          ),
        ],
      ),
    );
  }
}
