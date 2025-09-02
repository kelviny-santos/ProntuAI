import { AnamneseDados, Paciente, Consulta } from '@/types/database';

export interface ConsultationReport {
  paciente: Paciente;
  consulta: Consulta;
  anamnese: AnamneseDados[];
  generatedAt: string;
}

export class ReportGenerator {
  static generateConsultationReport(
    paciente: Paciente,
    consulta: Consulta,
    anamnese: AnamneseDados[]
  ): ConsultationReport {
    return {
      paciente,
      consulta,
      anamnese: anamnese.filter(item => item.status === 'confirmado' && item.conteudo),
      generatedAt: new Date().toISOString(),
    };
  }

  static formatReportAsText(report: ConsultationReport): string {
    const { paciente, consulta, anamnese } = report;
    const dataConsulta = new Date(consulta.data_consulta).toLocaleDateString('pt-BR');
    
    let reportText = `RELATÓRIO DE CONSULTA\n\n`;
    reportText += `Data: ${dataConsulta}\n`;
    reportText += `Paciente: ${paciente.nome}\n`;
    
    if (paciente.idade) {
      reportText += `Idade: ${paciente.idade} anos\n`;
    }
    
    if (paciente.sexo) {
      const sexoText = paciente.sexo === 'M' ? 'Masculino' : 
                      paciente.sexo === 'F' ? 'Feminino' : 'Outro';
      reportText += `Sexo: ${sexoText}\n`;
    }
    
    reportText += `\n--- ANAMNESE ---\n\n`;

    const categoriaLabels: Record<string, string> = {
      identificacao: 'IDENTIFICAÇÃO',
      queixa_principal: 'QUEIXA PRINCIPAL',
      hda: 'HISTÓRIA DA DOENÇA ATUAL',
      hpp: 'HISTÓRIA PATOLÓGICA PREGRESSA',
      historia_familiar: 'HISTÓRIA FAMILIAR',
      historia_social: 'HISTÓRIA SOCIAL',
      medicamentos: 'MEDICAMENTOS EM USO',
      alergias: 'ALERGIAS',
      exame_fisico: 'EXAME FÍSICO',
      hipoteses: 'HIPÓTESES DIAGNÓSTICAS',
      conduta: 'CONDUTA/PLANO TERAPÊUTICO',
    };

    anamnese.forEach(item => {
      const label = categoriaLabels[item.categoria] || item.categoria.toUpperCase();
      reportText += `${label}:\n${item.conteudo}\n\n`;
    });

    if (consulta.observacoes) {
      reportText += `OBSERVAÇÕES GERAIS:\n${consulta.observacoes}\n\n`;
    }

    reportText += `\nRelatório gerado em ${new Date(report.generatedAt).toLocaleString('pt-BR')}\n`;

    return reportText;
  }

  static exportAsJSON(report: ConsultationReport): string {
    return JSON.stringify(report, null, 2);
  }

  static async shareReport(report: ConsultationReport, format: 'text' | 'json' = 'text') {
    try {
      const content = format === 'json' 
        ? this.exportAsJSON(report)
        : this.formatReportAsText(report);

      // For web platform, we'll use a simple download approach
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `consulta_${report.paciente.nome.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      console.error('Error sharing report:', error);
      return false;
    }
  }
}