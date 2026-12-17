
import 'package:flutter/material.dart';
import '../core/cores.dart';

class CadastroServicoProfissional extends StatefulWidget {
  const CadastroServicoProfissional({super.key});

  @override
  State<CadastroServicoProfissional> createState() =>
      _CadastroServicoProfissionalState();
}

class _CadastroServicoProfissionalState
    extends State<CadastroServicoProfissional> {
  final nome = TextEditingController();
  final descricao = TextEditingController();
  final valor = TextEditingController();

  String categoria = 'Limpeza';

  @override
  void dispose() {
    nome.dispose();
    descricao.dispose();
    valor.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Cadastrar serviço'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          TextField(
            controller: nome,
            decoration: const InputDecoration(
              labelText: 'Nome do serviço',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          DropdownButtonFormField<String>(
            value: categoria,
            decoration: const InputDecoration(
              labelText: 'Categoria',
              border: OutlineInputBorder(),
            ),
            items: const [
              DropdownMenuItem(value: 'Limpeza', child: Text('Limpeza')),
              DropdownMenuItem(value: 'Elétrica', child: Text('Elétrica')),
              DropdownMenuItem(value: 'Hidráulica', child: Text('Hidráulica')),
              DropdownMenuItem(value: 'Pintura', child: Text('Pintura')),
              DropdownMenuItem(value: 'Reformas', child: Text('Reformas')),
            ],
            onChanged: (valorSelecionado) {
              if (valorSelecionado != null) {
                setState(() => categoria = valorSelecionado);
              }
            },
          ),
          const SizedBox(height: 15),
          TextField(
            controller: descricao,
            maxLines: 4,
            decoration: const InputDecoration(
              labelText: 'Descrição do serviço',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: valor,
            keyboardType: TextInputType.number,
            decoration: const InputDecoration(
              labelText: 'Preço (R\$)',
              prefixText: 'R\$ ',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 25),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(15),
            ),
            onPressed: () {
              if (nome.text.isEmpty ||
                  descricao.text.isEmpty ||
                  valor.text.isEmpty) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Preencha todos os campos.')),
                );
                return;
              }

              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Serviço cadastrado (demonstração)!')),
              );
            },
            child: const Text('Salvar serviço'),
          ),
        ],
      ),
    );
  }
}
