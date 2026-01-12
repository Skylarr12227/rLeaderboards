import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { format } from 'date-fns';
import { 
  Settings, Users, Shield, Calendar, Plus, Trash2, Edit2, Save, X, 
  Download, Upload, RotateCcw, AlertCircle, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useAppStore } from '@/lib/store';
import type { DailyChallenge } from '@/lib/data';

export default function Admin() {
  const { 
    isAdmin, players, clans, challenges,
    addPlayer, updatePlayer, deletePlayer,
    addClan, updateClan, deleteClan,
    addChallenge, updateChallenge, deleteChallenge,
    exportData, importData, resetData
  } = useAppStore();
  const [, navigate] = useLocation();

  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerClan, setNewPlayerClan] = useState<string>('none');
  
  const [newClanName, setNewClanName] = useState('');
  const [newClanTag, setNewClanTag] = useState('');
  
  const [challengeDate, setChallengeDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [challengeEntity, setChallengeEntity] = useState<string>('');
  const [challengeType, setChallengeType] = useState<'player' | 'clan'>('player');
  const [challengeNumber, setChallengeNumber] = useState<1 | 2 | 3>(1);
  const [challengeName, setChallengeName] = useState('');
  const [challengeValue, setChallengeValue] = useState('');
  const [challengeNotes, setChallengeNotes] = useState('');
  const [challengeProof, setChallengeProof] = useState('');
  
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  if (!isAdmin) {
    navigate('/login');
    return null;
  }

  const handleAddPlayer = () => {
    if (!newPlayerName.trim()) return;
    addPlayer({ 
      name: newPlayerName.trim(), 
      clanId: newPlayerClan === 'none' ? null : newPlayerClan 
    });
    setNewPlayerName('');
    setNewPlayerClan('none');
  };

  const handleAddClan = () => {
    if (!newClanName.trim() || !newClanTag.trim()) return;
    addClan({ name: newClanName.trim(), tag: newClanTag.trim().toUpperCase() });
    setNewClanName('');
    setNewClanTag('');
  };

  const handleAddChallenge = () => {
    if (!challengeEntity || !challengeName.trim() || !challengeValue) return;
    addChallenge({
      entityId: challengeEntity,
      entityType: challengeType,
      date: challengeDate,
      challengeNumber,
      name: challengeName.trim(),
      value: parseInt(challengeValue),
      notes: challengeNotes.trim() || undefined,
      proofLink: challengeProof.trim() || undefined,
    });
    setChallengeName('');
    setChallengeValue('');
    setChallengeNotes('');
    setChallengeProof('');
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rust-empires-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    setImportError('');
    setImportSuccess(false);
    if (importData(importJson)) {
      setImportSuccess(true);
      setImportJson('');
    } else {
      setImportError('Invalid JSON format. Please check your data.');
    }
  };

  const todaysChallenges = challenges.filter(c => c.date === challengeDate);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <Settings className="w-8 h-8 text-primary" />
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Manage players, clans, and record challenges</p>
        </div>
      </div>

      <Tabs defaultValue="challenges" className="space-y-6">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="challenges" className="font-display data-[state=active]:text-primary">
            <Calendar className="w-4 h-4 mr-2" />
            Challenges
          </TabsTrigger>
          <TabsTrigger value="players" className="font-display data-[state=active]:text-primary">
            <Users className="w-4 h-4 mr-2" />
            Players
          </TabsTrigger>
          <TabsTrigger value="clans" className="font-display data-[state=active]:text-primary">
            <Shield className="w-4 h-4 mr-2" />
            Clans
          </TabsTrigger>
          <TabsTrigger value="data" className="font-display data-[state=active]:text-primary">
            <Download className="w-4 h-4 mr-2" />
            Data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="challenges" className="space-y-6">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Record Challenge</CardTitle>
              <CardDescription>Add a daily challenge result for a player or clan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Date</label>
                  <Input
                    type="date"
                    value={challengeDate}
                    onChange={(e) => setChallengeDate(e.target.value)}
                    data-testid="input-challenge-date"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Type</label>
                  <Select value={challengeType} onValueChange={(v) => { setChallengeType(v as 'player' | 'clan'); setChallengeEntity(''); }}>
                    <SelectTrigger data-testid="select-challenge-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="player">Player</SelectItem>
                      <SelectItem value="clan">Clan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">{challengeType === 'player' ? 'Player' : 'Clan'}</label>
                  <Select value={challengeEntity} onValueChange={setChallengeEntity}>
                    <SelectTrigger data-testid="select-challenge-entity">
                      <SelectValue placeholder={`Select ${challengeType}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {(challengeType === 'player' ? players : clans).map((e) => (
                        <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Challenge #</label>
                  <Select value={String(challengeNumber)} onValueChange={(v) => setChallengeNumber(parseInt(v) as 1 | 2 | 3)}>
                    <SelectTrigger data-testid="select-challenge-number">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Challenge 1</SelectItem>
                      <SelectItem value="2">Challenge 2</SelectItem>
                      <SelectItem value="3">Challenge 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Challenge Name</label>
                  <Input
                    placeholder="e.g., Gather 1000 Wood"
                    value={challengeName}
                    onChange={(e) => setChallengeName(e.target.value)}
                    data-testid="input-challenge-name"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Score/Value</label>
                  <Input
                    type="number"
                    placeholder="Points earned"
                    value={challengeValue}
                    onChange={(e) => setChallengeValue(e.target.value)}
                    data-testid="input-challenge-value"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Notes (optional)</label>
                  <Input
                    placeholder="Any notes..."
                    value={challengeNotes}
                    onChange={(e) => setChallengeNotes(e.target.value)}
                    data-testid="input-challenge-notes"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Proof Link (optional)</label>
                  <Input
                    placeholder="Screenshot URL..."
                    value={challengeProof}
                    onChange={(e) => setChallengeProof(e.target.value)}
                    data-testid="input-challenge-proof"
                  />
                </div>
              </div>

              <Button onClick={handleAddChallenge} className="gradient-rust border-0 text-white font-display" data-testid="button-add-challenge">
                <Plus className="w-4 h-4 mr-2" />
                Add Challenge
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Today's Recorded Challenges ({todaysChallenges.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {todaysChallenges.map((c) => {
                  const entity = c.entityType === 'player' 
                    ? players.find(p => p.id === c.entityId) 
                    : clans.find(cl => cl.id === c.entityId);
                  return (
                    <div key={c.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        c.entityType === 'player' ? 'bg-primary/20 text-primary' : 'bg-accent/20 text-accent'
                      }`}>
                        {c.challengeNumber}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{entity?.name || 'Unknown'}</p>
                        <p className="text-sm text-muted-foreground">{c.name}</p>
                      </div>
                      <span className="font-display font-bold text-primary">{c.value}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive hover:text-destructive"
                        onClick={() => deleteChallenge(c.id)}
                        data-testid={`button-delete-challenge-${c.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  );
                })}
                {todaysChallenges.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No challenges recorded for this date</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="players" className="space-y-6">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Add Player</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 flex-wrap">
                <Input
                  placeholder="Player name"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  className="flex-1 min-w-[200px]"
                  data-testid="input-new-player"
                />
                <Select value={newPlayerClan} onValueChange={setNewPlayerClan}>
                  <SelectTrigger className="w-48" data-testid="select-player-clan">
                    <SelectValue placeholder="Select clan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Clan</SelectItem>
                    {clans.map(c => (
                      <SelectItem key={c.id} value={c.id}>[{c.tag}] {c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAddPlayer} className="gradient-rust border-0 text-white font-display" data-testid="button-add-player">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-display">All Players ({players.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {players.map((player) => {
                  const clan = clans.find(c => c.id === player.clanId);
                  return (
                    <div key={player.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30">
                      <Users className="w-5 h-5 text-primary" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{player.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {clan ? `[${clan.tag}] ${clan.name}` : 'No Clan'}
                        </p>
                      </div>
                      <Link href={`/player/${player.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => deletePlayer(player.id)}
                        data-testid={`button-delete-player-${player.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clans" className="space-y-6">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Add Clan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 flex-wrap">
                <Input
                  placeholder="Clan name"
                  value={newClanName}
                  onChange={(e) => setNewClanName(e.target.value)}
                  className="flex-1 min-w-[200px]"
                  data-testid="input-clan-name"
                />
                <Input
                  placeholder="Tag (e.g., WOLF)"
                  value={newClanTag}
                  onChange={(e) => setNewClanTag(e.target.value.slice(0, 4))}
                  className="w-32"
                  maxLength={4}
                  data-testid="input-clan-tag"
                />
                <Button onClick={handleAddClan} className="gradient-rust border-0 text-white font-display" data-testid="button-add-clan">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-display">All Clans ({clans.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {clans.map((clan) => {
                  const memberCount = players.filter(p => p.clanId === clan.id).length;
                  return (
                    <div key={clan.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30">
                      <Shield className="w-5 h-5 text-accent" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">[{clan.tag}] {clan.name}</p>
                        <p className="text-sm text-muted-foreground">{memberCount} members</p>
                      </div>
                      <Link href={`/clan/${clan.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => deleteClan(clan.id)}
                        data-testid={`button-delete-clan-${clan.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export Data
                </CardTitle>
                <CardDescription>Download all data as a JSON backup file</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleExport} variant="outline" className="w-full font-display" data-testid="button-export">
                  <Download className="w-4 h-4 mr-2" />
                  Download Backup
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <RotateCcw className="w-5 h-5" />
                  Reset Data
                </CardTitle>
                <CardDescription>Reset to sample data (cannot be undone)</CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="destructive" className="w-full font-display" data-testid="button-reset">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reset to Sample Data
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Are you sure?</DialogTitle>
                    </DialogHeader>
                    <p className="text-muted-foreground">This will delete all current data and restore the sample data. This action cannot be undone.</p>
                    <DialogFooter>
                      <Button variant="destructive" onClick={resetData} data-testid="button-confirm-reset">
                        Yes, Reset Everything
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Import Data
              </CardTitle>
              <CardDescription>Restore from a JSON backup file</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your JSON backup here..."
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                rows={6}
                data-testid="textarea-import"
              />
              {importError && (
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {importError}
                </div>
              )}
              {importSuccess && (
                <div className="flex items-center gap-2 text-green-500 text-sm">
                  <Check className="w-4 h-4" />
                  Data imported successfully!
                </div>
              )}
              <Button onClick={handleImport} variant="outline" className="font-display" data-testid="button-import">
                <Upload className="w-4 h-4 mr-2" />
                Import Data
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}