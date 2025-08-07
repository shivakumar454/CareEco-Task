export class CronParser {
  private static parseSchedule(schedule: string): number {
    const lowerSchedule = schedule.toLowerCase().trim();
    
    if (lowerSchedule.includes('every') && lowerSchedule.includes('minute')) {
      const match = lowerSchedule.match(/every\s+(\d+)\s+minute/);
      if (match) {
        return parseInt(match[1]) * 60 * 1000;  
      }
      if (lowerSchedule === 'every minute') {
        return 60 * 1000;
      }
    }
    
    if (lowerSchedule.includes('every') && lowerSchedule.includes('hour')) {
      const match = lowerSchedule.match(/every\s+(\d+)\s+hour/);
      if (match) {
        return parseInt(match[1]) * 60 * 60 * 1000;
      }
      if (lowerSchedule === 'every hour') {
        return 60 * 60 * 1000;
      }
    }
    
    if (lowerSchedule.includes('daily')) {
      const match = lowerSchedule.match(/daily\s+at\s+(\d+)\s*(am|pm)?/);
      if (match) {
        let hour = parseInt(match[1]);
        if (match[2] === 'pm' && hour !== 12) hour += 12;
        if (match[2] === 'am' && hour === 12) hour = 0;
        
        const now = new Date();
        const nextRun = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, 0, 0, 0);
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 1);
        }
        return nextRun.getTime() - now.getTime();
      }
      return 24 * 60 * 60 * 1000;  
    }
    
    if (lowerSchedule.includes('weekly')) {
      return 7 * 24 * 60 * 60 * 1000;
    }
    
    return 5 * 60 * 1000;
  }
  
  static getNextRunTime(schedule: string, lastRun?: Date): Date {
    const interval = this.parseSchedule(schedule);
    const baseTime = lastRun || new Date();
    return new Date(baseTime.getTime() + interval);
  }
  
  static shouldRun(schedule: string, lastRun?: Date): boolean {
    const nextRun = this.getNextRunTime(schedule, lastRun);
    return new Date() >= nextRun;
  }
}