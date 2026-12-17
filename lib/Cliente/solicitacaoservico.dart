
import 'package:flutter/material.dart';
import '../core/cores.dart';

class SolicitacaoServicoCliente extends StatefulWidget {
  const SolicitacaoServicoCliente({super.key});

  @override
  State<SolicitacaoServicoCliente> createState() =>
      _SolicitacaoServicoClienteState();
}

class _SolicitacaoServicoClienteState
    extends State<SolicitacaoServicoCliente> {
  final descricao = TextEditingController();
  DateTime? dataSelecionada;

  @override
  void dispose() {
    descricao.dispose();
    super.dispose();
  }

  Future<void> selecionarData() async {
    final data = await showDatePicker(
      context: context,
      initialDate: DateTime.now(),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );

    if (data != null) {
      setState(() => dataSelecionada = data);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Solicitar serviço'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Text(
            'Conte o que você precisa',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 20),
          const Text('Profissional selecionado'),
          const Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: AppColors.azul,
                child: Icon(Icons.person, color: Colors.white),
              ),
              title: Text('Carlos Oliveira'),
              subtitle: Text('Eletricista'),
            ),
          ),
          const SizedBox(height: 20),
          TextField(
            controller: descricao,
            maxLines: 4,
            decoration: const InputDecoration(
              labelText: 'Descreva o serviço necessário',
              border: OutlineInputBorder(),
              filled: true,
              fillColor: Colors.white,
            ),
          ),
          const SizedBox(height: 20),
          OutlinedButton.icon(
            onPressed: selecionarData,
            icon: const Icon(Icons.calendar_month),
            label: Text(
              dataSelecionada == null
                  ? 'Escolher data'
                  : '${dataSelecionada!.day}/${dataSelecionada!.month}/${dataSelecionada!.year}',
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
              Navigator.pushNamed(context, '/Cliente/resumopedido');
            },
            child: const Text('Continuar'),
          ),
        ],
      ),
    );
  }
}
