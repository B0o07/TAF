import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PlanoSemanal() {
  const [diaSelecionado, setDiaSelecionado] = useState('Segunda');
  const [streakDiario, setStreakDiario] = useState(0);
  const [missaoSemanaCumprida, setMissaoSemanaCumprida] = useState(false);
  const [ultimaDataTreino, setUltimaDataTreino] = useState<string | null>(null);

  const pegarDataHoje = (): string => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  };

  useEffect(() => {
    carregarEstadoGlobal();
  }, []);

  const carregarEstadoGlobal = async () => {
    try {
      const streakSalvo = await AsyncStorage.getItem('@milico_streak');
      const ultimaDataSalva = await AsyncStorage.getItem('@milico_ultima_data');
      const dataHoje = pegarDataHoje();

      if (streakSalvo) {
        setStreakDiario(parseInt(streakSalvo, 10));
      }

      if (ultimaDataSalva) {
        setUltimaDataTreino(ultimaDataSalva);
        if (ultimaDataSalva === dataHoje) {
          setMissaoSemanaCumprida(true);
        }
      }
    } catch (error) {
      console.error("Erro ao sincronizar dados semanais:", error);
    }
  };

  const cronograma = [
    {
      dia: 'Segunda-feira',
      foco: 'Corpo Inteiro (Força + Resistência)',
      missao: [
        'Aquecimento (10 min): Corrida leve 5 min + Polichinelos (2x30) + Mobilidade articular',
        'Circuito (4 voltas / 45 seg por exercício / 15 seg descanso):',
        '1. Flexão padrão (push-up)',
        '2. Agachamento com salto',
        '3. Barra fixa (máximo de repetições)',
        '4. Burpees',
        '5. Prancha com toques nos ombros',
        '6. Corrida estacionária com joelhos altos (high knees)',
        'Finalização: Abdominais militares (3x30) + Alongamento guiado'
      ]
    },
    {
      dia: 'Terça-feira',
      foco: 'Core e Explosão',
      missao: [
        'Aquecimento: Pular corda 5 min + Mobilidade de quadril e ombros',
        'Treino (4 séries):',
        '1. Prancha frontal - 1 min',
        '2. Prancha lateral - 30s cada lado',
        '3. Abdominal V-up - 20 reps',
        '4. Saltos laterais (explosão) - 30s',
        '5. Mountain climbers - 30s',
        'Extra: Subida em escada/caixa com agilidade (3x1 min) + Sprint 50m + caminhada 50m (8 tiros)'
      ]
    },
    {
      dia: 'Quarta-feira',
      foco: 'Recuperação Ativa / Mobilidade',
      missao: [
        'Caminhada rápida ou trote leve - 30 min',
        'Exercícios de mobilidade e flexibilidade (Rotação de quadril, torção torácica, alongamento dinâmico)',
        'Yoga militar / alongamento funcional - 15 a 20 min',
        'Respiração diafragmática + relaxamento'
      ]
    },
    {
      dia: 'Quinta-feira',
      foco: 'Parte Superior (Puxadas e Empurrões)',
      missao: [
        'Aquecimento: Flexão inclinada + mobilidade escapular',
        'Super-séries (4 voltas):',
        '1. Barra fixa + Flexão diamante',
        '2. Paralelas (dips) + Flexão arqueiro (archer push-up)',
        '3. Australian pull-up + Prancha com toques',
        '4. Flexão explosiva (clap push-up) - 10 reps',
        'Desafio final: AMRAP (10 min): 5 barras + 10 flexões + 15 agachamentos'
      ]
    },
    {
      dia: 'Sexta-feira',
      foco: 'Inferiores e Corrida Militar',
      missao: [
        'Aquecimento: Agachamentos isométricos, mobilidade de tornozelo, pular corda',
        'Treino (3 circuitos):',
        '1. Agachamento livre - 20 reps',
        '2. Avanço (lunge) - 10 cada perna',
        '3. Pistol squat (assistido se necessário) - 6 cada perna',
        '4. Corrida em zigue-zague - 30s',
        'Corrida Militar: 5 tiros de 400m (80-90% intensidade) com 1 min descanso',
        'Finalização: Prancha abdominal (3x1 min) + Alongamento completo'
      ]
    },
    {
      dia: 'Sábado e Domingo',
      foco: 'Manutenção e Descanso do Guerreiro',
      missao: [
        'Hidratação intensa e alimentação proteica focada em energia',
        'Descanso total para regeneração muscular',
        'Observação: Pode treinar com mochila tática com peso para simular fardamento'
      ]
    }
  ];

  const treinoAtual = cronograma.find(item => item.dia.includes(diaSelecionado)) || cronograma[0];

  const registrarTreinoSemanal = async () => {
    if (missaoSemanaCumprida) {
      Alert.alert("Aviso", "O treino de hoje já foi registrado no sistema, guerreiro!");
      return;
    }

    const dataHoje = pegarDataHoje();
    let novoStreak = streakDiario;

    if (ultimaDataTreino) {
      const dataAnterior = new Date(ultimaDataTreino);
      const dataAtual = new Date(dataHoje);
      const diferencaDias = (dataAtual.getTime() - dataAnterior.getTime()) / (1000 * 60 * 60 * 24);

      if (diferencaDias > 1) {
        Alert.alert("⚠️ FALHA NA MISSÃO", "Mais de 24h sem registrar atividade. Streak zerada!");
        novoStreak = 1;
      } else if (diferencaDias === 1) {
        novoStreak += 1;
      }
    } else {
      novoStreak += 1;
    }

    setStreakDiario(novoStreak);
    setUltimaDataTreino(dataHoje);
    setMissaoSemanaCumprida(true);

    try {
      await AsyncStorage.setItem('@milico_streak', String(novoStreak));
      await AsyncStorage.setItem('@milico_ultima_data', dataHoje);
      Alert.alert("Missão Cumprida!", "Plano de calistenia executado e sincronizado com a sua Streak!");
    } catch (error) {
      console.error("Erro ao salvar streak semanal:", error);
    }
  };

  return (
    <ScrollView style={styles.containerGeral}>
      <View style={styles.cardInfo}>
        <Text style={styles.textoCardGrito}>Plano de Batalha Semanal</Text>
        <Text style={styles.streak}>🔥 {streakDiario} Dias</Text>

        {/* Seletor de Dias */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.containerBotoesDias}>
          {cronograma.map((item, index) => {
            const diaCurto = item.dia.split('-')[0].trim();
            const selecionado = diaSelecionado === diaCurto;
            return (
              <TouchableOpacity 
                key={index}
                style={[styles.botaoDia, selecionado && styles.botaoDiaAtivo]}
                onPress={() => setDiaSelecionado(diaCurto)}
              >
                <Text style={[styles.textoBotaoDia, selecionado && styles.textoBotaoDiaAtivo]}>
                  {diaCurto}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Card de Detalhes da Missão do Dia */}
        <View style={styles.cardMissaoDia}>
          <Text style={styles.focoDiaHeader}>🎯 Foco: {treinoAtual.foco}</Text>
          
          {treinoAtual.missao.map((passo, idx) => (
            <View key={idx} style={styles.linhaPasso}>
              <Text style={styles.bulletPasso}>⚡</Text>
              <Text style={styles.textoPasso}>{passo}</Text>
            </View>
          ))}

          {/* Botão de Conclusão do Treino do Dia */}
          <TouchableOpacity 
            style={[styles.botaoMissao, missaoSemanaCumprida && styles.botaoMissaoConcluida]} 
            onPress={registrarTreinoSemanal}
          >
            <Text style={styles.textoBotaoMissao}>
              {missaoSemanaCumprida ? "🛡️ TREINO DO DIA CONCLUÍDO" : "⚔️ CUMPRIR META DO DIA"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  containerGeral: {
    flex: 1,
    backgroundColor: '#121214',
  },
  cardInfo: {
    backgroundColor: '#1a1e16',
    padding: 20,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#3f6212',
  },
  textoCardGrito: {
    color: '#ecfccb',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  streak: {
    color: '#fb923c',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  containerBotoesDias: {
    marginBottom: 15,
  },
  botaoDia: {
    backgroundColor: '#121214',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3f6212',
    marginRight: 8,
  },
  botaoDiaAtivo: {
    backgroundColor: '#3f6212',
    borderColor: '#65a30d',
  },
  textoBotaoDia: {
    color: '#a1a1aa',
    fontWeight: 'bold',
    fontSize: 14,
  },
  textoBotaoDiaAtivo: {
    color: '#ffffff',
  },
  cardMissaoDia: {
    backgroundColor: '#272d22',
    padding: 16,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#fb923c',
  },
  focoDiaHeader: {
    color: '#fb923c',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  linhaPasso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletPasso: {
    marginRight: 8,
    fontSize: 12,
  },
  textoPasso: {
    color: '#e4e4e7',
    fontSize: 14,
    flex: 1,
  },
  botaoMissao: {
    backgroundColor: '#3f6212',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#65a30d',
    marginTop: 15,
  },
  botaoMissaoConcluida: {
    backgroundColor: '#14532d',
    borderColor: '#22c55e',
  },
  textoBotaoMissao: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});