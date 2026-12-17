
import 'package:flutter/material.dart';
import '../core/cores.dart';

class FiltrosCliente extends StatefulWidget {
  const FiltrosCliente({super.key});

  @override
  State<FiltrosCliente> createState() => _FiltrosClienteState();
}

class _FiltrosClienteState extends State<FiltrosCliente> {
  double distancia = 10;
  double avaliacao = 3;
  bool disponivelHoje = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Filtros'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(22),
        children: [
          const Text(
            'Distância máxima',
            style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
          ),
          Slider(
            value: distancia,
            min: 1,
            max: 50,
            divisions: 49,
            activeColor: AppColors.laranja,
            label: '${distancia.round()} km',
            onChanged: (valor) {
              setState(() => distancia = valor);
            },
          ),
          Text('${distancia.round()} quilômetros'),
          const SizedBox(height: 25),
          const Text(
            'Avaliação mínima',
            style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
          ),
          Slider(
            value: avaliacao,
            min: 1,
            max: 5,
            divisions: 4,
            activeColor: AppColors.laranja,
            label: avaliacao.toStringAsFixed(1),
            onChanged: (valor) {
              setState(() => avaliacao = valor);
            },
          ),
          Text('${avaliacao.toStringAsFixed(1)} estrelas ou mais'),
          const SizedBox(height: 25),
          SwitchListTile(
            value: disponivelHoje,
            activeColor: AppColors.laranja,
            title: const Text('Disponível hoje'),
            subtitle: const Text('Mostrar profissionais disponíveis hoje'),
            onChanged: (valor) {
              setState(() => disponivelHoje = valor);
            },
          ),
          const SizedBox(height: 30),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(17),
            ),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Filtros demonstrativos aplicados.')),
              );
            },
            child: const Text('Aplicar filtros'),
          ),
        ],
      ),
    );
  }
}
