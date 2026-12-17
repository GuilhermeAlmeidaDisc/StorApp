
import 'package:flutter/material.dart';
import '../core/cores.dart';

class PagamentoCliente extends StatefulWidget {
  const PagamentoCliente({super.key});

  @override
  State<PagamentoCliente> createState() => _PagamentoClienteState();
}

class _PagamentoClienteState extends State<PagamentoCliente> {
  String metodo = 'Pix';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Pagamento'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Escolha a forma de pagamento',
              style: TextStyle(fontSize: 21, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),
            RadioListTile<String>(
              value: 'Pix',
              groupValue: metodo,
              activeColor: AppColors.laranja,
              title: const Text('Pix'),
              secondary: const Icon(Icons.pix, color: AppColors.azul),
              onChanged: (valor) => setState(() => metodo = valor!),
            ),
            RadioListTile<String>(
              value: 'Cartão de crédito',
              groupValue: metodo,
              activeColor: AppColors.laranja,
              title: const Text('Cartão de crédito'),
              secondary: const Icon(Icons.credit_card),
              onChanged: (valor) => setState(() => metodo = valor!),
            ),
            RadioListTile<String>(
              value: 'Dinheiro',
              groupValue: metodo,
              activeColor: AppColors.laranja,
              title: const Text('Dinheiro'),
              secondary: const Icon(Icons.payments),
              onChanged: (valor) => setState(() => metodo = valor!),
            ),
            const Spacer(),
            const Text(
              'Total estimado: R\$ 100,00',
              style: TextStyle(
                fontSize: 21,
                fontWeight: FontWeight.bold,
                color: AppColors.azulEscuro,
              ),
            ),
            const SizedBox(height: 15),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.laranja,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.all(17),
                ),
                onPressed: () {
                  Navigator.pushNamed(context, '/Cliente/resultadopagamento');
                },
                child: const Text('Confirmar pagamento'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
