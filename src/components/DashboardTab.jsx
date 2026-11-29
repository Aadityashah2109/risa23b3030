import  { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Plus,
  Sliders,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EVENT_META } from '../data/seedData';
import { formatINR, formatPct } from '../utils/formatters';
export default function DashboardTab({ state, analytics, actions }) {
  const [scenarioKey, setScenarioKey] = useState('base');
  const [showAssumptionsEditor, setShowAssumptionsEditor] = useState(false);
  const [bottomView, setBottomView] = useState('tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskOwner, setNewTaskOwner] = useState('Riya Kapoor');
  const [newTaskDeadline, setNewTaskDeadline] = useState('Week 5');
  const [newTaskCampaign, setNewTaskCampaign] = useState('bet-1');
  const {
    kpis,
    funnelStages,
    conversionBottleneck,
    expectedWeek4Prospects,
    prospectPaceGap,
    campaignStats,
    scenarios,
  } = analytics;
  const stretchMax = EVENT_META.stretchTarget;
  const paidWidthPct = Math.min(100, (kpis.cashCollected / stretchMax) * 100);
