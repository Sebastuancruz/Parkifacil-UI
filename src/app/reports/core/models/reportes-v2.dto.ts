export interface ReportFiltersRequest {
  startDate: string;
  endDate: string;
  zoneId?: number;
  meterIds?: number[];
  operatorId?: number;
  includeOpenCuts?: boolean;
  includeCancelledCuts?: boolean;
  severityFilter?: string[];
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC' | string;
  timezone?: string;
}

export interface ReportMetadataDto {
  reportType: 'EXECUTIVE' | 'OPERATIONAL' | string;
  generatedAt: string;
  generatedBy?: string;
  apiVersion: string;
  traceId?: string;
  timezone?: string;
  isPreview: boolean;
  executionMs?: number;
}

export interface KpiMetricDto {
  code: string;
  label: string;
  value: number;
  unit?: string;
  trendDirection?: 'UP' | 'DOWN' | 'FLAT' | string;
  trendValue?: number;
  targetValue?: number;
  status?: 'OK' | 'WARNING' | 'CRITICAL' | string;
}

export interface DailyIncomePointDto {
  date: string;
  totalIncome: number;
  ticketsCount: number;
  averageTicket?: number;
}

export interface RankingItemDto {
  rank: number;
  entityId: string;
  entityName: string;
  metricCode: string;
  metricValue: number;
  participationPct?: number;
}

export interface ExecutiveInsightDto {
  code: string;
  title: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | string;
  impactArea?: string;
  confidenceScore?: number;
}

export interface ExecutiveRecommendationDto {
  code: string;
  title: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW' | string;
  expectedImpact?: string;
  ownerArea?: string;
  dueInDays?: number;
}

export interface PeriodSummaryItemDto {
  metricCode: string;
  metricLabel: string;
  currentValue: number;
  previousValue?: number;
  absoluteDelta?: number;
  relativeDeltaPct?: number;
  improving?: boolean;
}

export interface OperationalCutRowDto {
  cutId: number;
  meterId: number;
  meterCode: string;
  zoneName?: string;
  openedAt: string;
  closedAt?: string;
  status: 'OPEN' | 'CLOSED' | 'CANCELLED' | string;
  expectedAmount?: number;
  declaredAmount?: number;
  differenceAmount?: number;
  differencePct?: number;
  ticketsCount?: number;
  operatorName?: string;
  controlStatus?: string;
}

export interface OperationalIncidentDto {
  incidentId: number;
  cutId?: number;
  meterId?: number;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string;
  detectedAt: string;
  description: string;
  resolutionStatus: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | string;
  resolvedAt?: string;
  owner?: string;
}

export interface OperationalControlsSummaryDto {
  totalCuts: number;
  openCuts: number;
  closedCuts: number;
  cancelledCuts: number;
  cutsWithDifference: number;
  incidentsCount: number;
  compliancePct?: number;
  avgCloseMinutes?: number;
}

export interface ExecutiveReportResponse {
  metadata: ReportMetadataDto;
  kpis: KpiMetricDto[];
  dailyIncomeSeries: DailyIncomePointDto[];
  ranking: RankingItemDto[];
  insights: ExecutiveInsightDto[];
  recommendations: ExecutiveRecommendationDto[];
  periodSummary: PeriodSummaryItemDto[];
}

export interface OperationalReportResponse {
  metadata: ReportMetadataDto;
  controlsSummary: OperationalControlsSummaryDto;
  cuts: OperationalCutRowDto[];
  incidents: OperationalIncidentDto[];
  periodSummary?: PeriodSummaryItemDto[];
  dailyIncomeSeries?: DailyIncomePointDto[];
  totalItems?: number;
}
