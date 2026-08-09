import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class LocalDbFallback {
  constructor() {
    this.storeFile = path.join(__dirname, 'habix_store.json');
    this.data = this.loadStore();
  }

  loadStore() {
    try {
      if (fs.existsSync(this.storeFile)) {
        return JSON.parse(fs.readFileSync(this.storeFile, 'utf8'));
      }
    } catch (e) {
      console.warn('Failed to load JSON store, starting fresh:', e);
    }
    return {
      users: this.data?.users || [],
      user_assessments: this.data?.user_assessments || [],
      water_logs: this.data?.water_logs || [],
      meal_logs: this.data?.meal_logs || [],
      workout_logs: this.data?.workout_logs || [],
      sleep_logs: this.data?.sleep_logs || [],
      step_logs: this.data?.step_logs || [],
      weight_logs: this.data?.weight_logs || [],
      user_preferences: this.data?.user_preferences || [],
      learning_events: this.data?.learning_events || [],
      meal_feedback: this.data?.meal_feedback || [],
      workout_feedback: this.data?.workout_feedback || [],
      recommendation_feedback: this.data?.recommendation_feedback || [],
      user_behavior_events: this.data?.user_behavior_events || [],
      achievements: this.data?.achievements || [],
      user_achievements: this.data?.user_achievements || [],
      daily_scores: this.data?.daily_scores || [],
      goals: this.data?.goals || [],
      notifications: this.data?.notifications || [],
      notification_preferences: this.data?.notification_preferences || this.data?.notification_settings || [],
      notification_settings: this.data?.notification_settings || this.data?.notification_preferences || [],
      user_food_preferences: this.data?.user_food_preferences || [],
    };
  }

  saveStore() {
    try {
      fs.writeFileSync(this.storeFile, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error('Failed to save JSON store:', e);
    }
  }

  async query(sql, params = []) {
    const cleanSql = sql.toLowerCase().replace(/\s+/g, ' ').trim();

    // 1. Insert User
    if (cleanSql.includes('insert into users')) {
      const [full_name, email, password, age, gender, height, weight] = params;
      const newUser = {
        id: this.data.users.length + 1,
        full_name,
        email,
        password,
        age: age || 25,
        gender: gender || 'Other',
        height: height || '175cm',
        weight: weight || '70kg',
        assessment_completed: 0,
        assessment_completed_at: null,
        created_at: new Date().toISOString(),
      };
      this.data.users.push(newUser);
      this.saveStore();
      return [{ insertId: newUser.id }];
    }

    // Update User assessment status or profile fields
    if (cleanSql.includes('update users set')) {
      const userId = Number(params[params.length - 1]);
      const userObj = this.data.users.find((u) => u.id === userId);
      if (userObj) {
        if (cleanSql.includes('assessment_completed')) {
          userObj.assessment_completed = params[0] ? 1 : 0;
          userObj.assessment_completed_at = new Date().toISOString();
        }
        if (cleanSql.includes('full_name')) userObj.full_name = params[0];
        if (cleanSql.includes('email')) userObj.email = params[1] || userObj.email;
        if (cleanSql.includes('profile_photo')) userObj.profile_photo = params[2] || userObj.profile_photo;
        if (cleanSql.includes('age')) userObj.age = params[3] || userObj.age;
        if (cleanSql.includes('gender')) userObj.gender = params[4] || userObj.gender;
        if (cleanSql.includes('height')) userObj.height = params[5] || userObj.height;
        if (cleanSql.includes('weight')) userObj.weight = params[6] || userObj.weight;
        this.saveStore();
      }
      return [{ affectedRows: 1 }];
    }

    // 2. Select User by email
    if (cleanSql.includes('select * from users where email')) {
      const email = params[0];
      const excludeId = params[1] ? Number(params[1]) : null;
      let found = (this.data.users || []).filter((u) => u.email === email);
      if (excludeId) {
        found = found.filter((u) => u.id !== excludeId);
      }
      return [found];
    }

    // 3. Select User by id
    if (cleanSql.includes('select * from users where id')) {
      const id = Number(params[0]);
      if (!this.data.users) this.data.users = [];
      if (!this.data.users.find((u) => u.id === 1)) {
        this.data.users.push({
          id: 1,
          full_name: 'Loki',
          email: 'loki@example.com',
          profile_photo: '',
          age: 25,
          gender: 'Male',
          height: '170cm',
          weight: '75kg',
          assessment_completed: 1,
        });
      }
      if (!this.data.user_assessments) this.data.user_assessments = [];
      let user1Assess = this.data.user_assessments.find((a) => a.user_id === 1);
      if (!user1Assess) {
        user1Assess = {
          id: 1,
          user_id: 1,
          age: 25,
          gender: 'Male',
          height: 170,
          weight: 75,
          fitness_level: 'Beginner',
          facility_preference: 'Full Gym',
          available_equipment: 'Full Gym',
          primary_goal: 'Fat Loss',
          activity_level: 'Moderately Active',
          food_preference: 'Non-Vegetarian',
          dietary_preference: 'Non-Vegetarian',
        };
        this.data.user_assessments.push(user1Assess);
      } else if (user1Assess.height === 23 || user1Assess.weight === 23 || user1Assess.primary_goal === 23) {
        user1Assess.height = 170;
        user1Assess.weight = 75;
        user1Assess.primary_goal = 'Fat Loss';
      }
      const found = this.data.users.filter((u) => u.id === id);
      return [found];
    }

    // User Assessments Queries
    if (cleanSql.includes('select * from user_assessments where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_assessments) this.data.user_assessments = [];
      const found = this.data.user_assessments.filter((a) => a.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_assessments') || cleanSql.includes('replace into user_assessments')) {
      const userId = Number(params[0]);
      if (!this.data.user_assessments) this.data.user_assessments = [];

      let rec = this.data.user_assessments.find((a) => a.user_id === userId);
      if (!rec) {
        rec = { id: this.data.user_assessments.length + 1, user_id: userId };
        this.data.user_assessments.push(rec);
      }

      if (params.length >= 17) {
        rec.primary_goal = params[1];
        rec.timeline = params[2];
        rec.fitness_level = params[3];
        rec.workout_frequency = params[4];
        rec.activity_type = params[5];
        rec.nutrition_level = params[6];
        rec.diet_preference = params[7];
        rec.nutrition_challenge = params[8];
        rec.sleep_duration = params[9];
        rec.stress_level = params[10];
        rec.hydration = params[11];
        rec.budget_category = params[12];
        rec.facility_preference = params[13];
        rec.medical_notes = params[14] || '';
        rec.has_doctor_clearance = params[15] ? 1 : 0;
        rec.health_score = params[16] || 84;
      } else if (params.length === 8) {
        rec.primary_goal = params[1];
        rec.facility_preference = params[2];
        rec.workout_frequency = params[3];
        rec.fitness_level = params[4];
        rec.available_equipment = params[5];
        rec.workout_duration = params[6];
        rec.exercises_to_avoid = params[7];
      }

      // Update user record
      const u = this.data.users.find((usr) => usr.id === userId);
      if (u) {
        u.assessment_completed = 1;
        u.assessment_completed_at = new Date().toISOString();
      }
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('update user_assessments set age = ?, gender = ?') || cleanSql.includes('update user_assessments set age = ?')) {
      const [age, gender, height, weight, fitness_level, facility_preference, available_equipment, primary_goal, activity_level, food_preference, dietary_preference, user_id] = params;
      let rec = (this.data.user_assessments || []).find((a) => a.user_id === Number(user_id));
      if (!rec) {
        if (!this.data.user_assessments) this.data.user_assessments = [];
        rec = { id: this.data.user_assessments.length + 1, user_id: Number(user_id) };
        this.data.user_assessments.push(rec);
      }
      rec.age = age;
      rec.gender = gender;
      rec.height = height;
      rec.weight = weight;
      rec.fitness_level = fitness_level;
      rec.facility_preference = facility_preference;
      rec.available_equipment = available_equipment;
      rec.primary_goal = primary_goal;
      rec.activity_level = activity_level;
      rec.food_preference = food_preference;
      rec.dietary_preference = dietary_preference;
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('update user_assessments set')) {
      const userId = Number(params[params.length - 1]);
      let rec = (this.data.user_assessments || []).find((a) => a.user_id === userId);
      if (!rec) {
        if (!this.data.user_assessments) this.data.user_assessments = [];
        rec = { id: this.data.user_assessments.length + 1, user_id: userId };
        this.data.user_assessments.push(rec);
      }
      if (cleanSql.includes('diet_preference')) rec.diet_preference = params[0];
      if (cleanSql.includes('budget_category')) rec.budget_category = params[1] || rec.budget_category;
      if (cleanSql.includes('food_source')) rec.food_source = params[0];
      if (cleanSql.includes('user_type')) rec.user_type = params[0];
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('update user_assessments set food_source')) {
      const [food_source, cooking_access, outside_food_frequency, userId] = params;
      let rec = this.data.user_assessments.find((a) => a.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_assessments.length + 1, user_id: Number(userId) };
        this.data.user_assessments.push(rec);
      }
      rec.food_source = food_source;
      rec.cooking_access = cooking_access;
      rec.outside_food_frequency = outside_food_frequency;
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('update user_assessments set user_type')) {
      const [user_type, userId] = params;
      let rec = this.data.user_assessments.find((a) => a.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_assessments.length + 1, user_id: Number(userId) };
        this.data.user_assessments.push(rec);
      }
      rec.user_type = user_type;
      rec.updated_at = new Date().toISOString();
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('update user_assessments set')) {
      const [
        updatedGoal,
        updatedLocation,
        updatedDays,
        updatedLevel,
        updatedEquipment,
        updatedDuration,
        updatedAvoid,
        userId,
      ] = params;

      if (!this.data.user_assessments) this.data.user_assessments = [];
      let rec = this.data.user_assessments.find((a) => a.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_assessments.length + 1, user_id: Number(userId) };
        this.data.user_assessments.push(rec);
      }

      rec.primary_goal = updatedGoal;
      rec.facility_preference = updatedLocation;
      rec.workout_frequency = updatedDays;
      rec.fitness_level = updatedLevel;
      rec.available_equipment = updatedEquipment;
      rec.workout_duration = updatedDuration;
      rec.exercises_to_avoid = updatedAvoid;

      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // User Workout Plans Queries
    if (cleanSql.includes('select * from user_workout_plans where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_workout_plans) this.data.user_workout_plans = [];
      const found = this.data.user_workout_plans.filter((p) => p.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_workout_plans')) {
      const [userId, planJsonStr] = params;
      if (!this.data.user_workout_plans) this.data.user_workout_plans = [];
      let rec = this.data.user_workout_plans.find((p) => p.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_workout_plans.length + 1, user_id: Number(userId) };
        this.data.user_workout_plans.push(rec);
      }
      rec.plan_json = planJsonStr;
      rec.updated_at = new Date().toISOString();
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('update user_workout_plans set')) {
      const [planJsonStr, userId] = params;
      if (!this.data.user_workout_plans) this.data.user_workout_plans = [];
      let rec = this.data.user_workout_plans.find((p) => p.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_workout_plans.length + 1, user_id: Number(userId) };
        this.data.user_workout_plans.push(rec);
      }
      rec.plan_json = planJsonStr;
      rec.updated_at = new Date().toISOString();
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // User Meal Plans Queries
    if (cleanSql.includes('select * from user_meal_plans where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      const found = this.data.user_meal_plans.filter((p) => p.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_meal_plans')) {
      const [userId, planJsonStr] = params;
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      let rec = this.data.user_meal_plans.find((p) => p.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_meal_plans.length + 1, user_id: Number(userId) };
        this.data.user_meal_plans.push(rec);
      }
      rec.plan_json = planJsonStr;
      rec.updated_at = new Date().toISOString();
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('update user_meal_plans set')) {
      const [planJsonStr, userId] = params;
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      let rec = this.data.user_meal_plans.find((p) => p.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_meal_plans.length + 1, user_id: Number(userId) };
        this.data.user_meal_plans.push(rec);
      }
      rec.plan_json = planJsonStr;
      rec.updated_at = new Date().toISOString();
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // User Foods Fallback Queries
    if (cleanSql.includes('select * from user_foods where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_foods) this.data.user_foods = [];
      const found = this.data.user_foods.filter((f) => f.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_foods')) {
      const [userId, food_name, serving_size, calories, protein, carbs, fat, fiber, notes] = params;
      if (!this.data.user_foods) this.data.user_foods = [];
      const newFood = {
        id: this.data.user_foods.length + 1,
        user_id: Number(userId),
        food_name,
        serving_size,
        calories: Number(calories || 0),
        protein: Number(protein || 0),
        carbs: Number(carbs || 0),
        fat: Number(fat || 0),
        fiber: Number(fiber || 0),
        notes,
        created_at: new Date().toISOString(),
      };
      this.data.user_foods.push(newFood);
      this.saveStore();
      return [{ insertId: newFood.id }];
    }

    if (cleanSql.includes('update user_foods set')) {
      const [food_name, serving_size, calories, protein, carbs, fat, fiber, notes, id, userId] = params;
      if (!this.data.user_foods) this.data.user_foods = [];
      const item = this.data.user_foods.find((f) => f.id === Number(id) && f.user_id === Number(userId));
      if (item) {
        item.food_name = food_name;
        item.serving_size = serving_size;
        item.calories = Number(calories || 0);
        item.protein = Number(protein || 0);
        item.carbs = Number(carbs || 0);
        item.fat = Number(fat || 0);
        item.fiber = Number(fiber || 0);
        item.notes = notes;
      }
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }

    if (cleanSql.includes('delete from user_foods where id')) {
      const [id, userId] = params;
      if (!this.data.user_foods) this.data.user_foods = [];
      this.data.user_foods = this.data.user_foods.filter((f) => !(f.id === Number(id) && f.user_id === Number(userId)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('update user_assessments set tamil_nadu_pref')) {
      const [tamil_nadu_pref, userId] = params;
      let rec = this.data.user_assessments.find((a) => a.user_id === Number(userId));
      if (rec) {
        rec.tamil_nadu_pref = tamil_nadu_pref;
        this.saveStore();
      }
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('update user_assessments set food_source')) {
      const [food_source, cooking_access, outside_food_frequency, userId] = params;
      let rec = this.data.user_assessments.find((a) => a.user_id === Number(userId));
      if (!rec) {
        rec = { id: this.data.user_assessments.length + 1, user_id: Number(userId) };
        this.data.user_assessments.push(rec);
      }
      rec.food_source = food_source;
      rec.cooking_access = cooking_access;
      rec.outside_food_frequency = outside_food_frequency;
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // Food Ratings Queries
    if (cleanSql.includes('select * from user_food_ratings where user_id')) {
      const userId = Number(params[0]);
      const foodName = params[1] ? String(params[1]) : null;
      if (!this.data.user_food_ratings) this.data.user_food_ratings = [];
      let found = this.data.user_food_ratings.filter((r) => r.user_id === userId);
      if (foodName) {
        found = found.filter((r) => r.food_name === foodName);
      }
      return [found];
    }

    if (cleanSql.includes('insert into user_food_ratings')) {
      const [userId, food_name, rating] = params;
      if (!this.data.user_food_ratings) this.data.user_food_ratings = [];
      const newRating = {
        id: this.data.user_food_ratings.length + 1,
        user_id: Number(userId),
        food_name,
        rating,
        updated_at: new Date().toISOString(),
      };
      this.data.user_food_ratings.push(newRating);
      this.saveStore();
      return [{ insertId: newRating.id }];
    }

    if (cleanSql.includes('update user_food_ratings set rating')) {
      const [rating, id, userId] = params;
      if (!this.data.user_food_ratings) this.data.user_food_ratings = [];
      const item = this.data.user_food_ratings.find((r) => r.id === Number(id) && r.user_id === Number(userId));
      if (item) {
        item.rating = rating;
        item.updated_at = new Date().toISOString();
      }
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }

    // Meal Adherence Queries
    if (cleanSql.includes('select * from user_meal_adherence where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_meal_adherence) this.data.user_meal_adherence = [];
      const found = this.data.user_meal_adherence.filter((m) => m.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_meal_adherence')) {
      const [userId, meal_title, status, replacement_dish, notes, log_date] = params;
      if (!this.data.user_meal_adherence) this.data.user_meal_adherence = [];
      const newAdherence = {
        id: this.data.user_meal_adherence.length + 1,
        user_id: Number(userId),
        meal_title,
        status,
        replacement_dish,
        notes,
        log_date,
        created_at: new Date().toISOString(),
      };
      this.data.user_meal_adherence.push(newAdherence);
      this.saveStore();
      return [{ insertId: newAdherence.id }];
    }

    // Workout Adherence Queries
    if (cleanSql.includes('select * from user_workout_adherence where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_workout_adherence) this.data.user_workout_adherence = [];
      const found = this.data.user_workout_adherence.filter((w) => w.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_workout_adherence')) {
      const [userId, workout_title, status, difficulty_feedback, completed_duration_mins, notes, log_date] = params;
      if (!this.data.user_workout_adherence) this.data.user_workout_adherence = [];
      const newAdherence = {
        id: this.data.user_workout_adherence.length + 1,
        user_id: Number(userId),
        workout_title,
        status,
        difficulty_feedback,
        completed_duration_mins,
        notes,
        log_date,
        created_at: new Date().toISOString(),
      };
      this.data.user_workout_adherence.push(newAdherence);
      this.saveStore();
      return [{ insertId: newAdherence.id }];
    }

    // User Meal Plans Queries
    if (cleanSql.includes('select * from user_meal_plans where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      const found = this.data.user_meal_plans.filter((p) => p.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_meal_plans')) {
      const [userId, plan_json] = params;
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      const newPlan = {
        id: this.data.user_meal_plans.length + 1,
        user_id: Number(userId),
        plan_json: typeof plan_json === 'object' ? JSON.stringify(plan_json) : plan_json,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.data.user_meal_plans.push(newPlan);
      this.saveStore();
      return [{ insertId: newPlan.id }];
    }

    if (cleanSql.includes('update user_meal_plans set plan_json')) {
      const [plan_json, userId] = params;
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      let rec = this.data.user_meal_plans.find((p) => p.user_id === Number(userId));
      if (rec) {
        rec.plan_json = typeof plan_json === 'object' ? JSON.stringify(plan_json) : plan_json;
        rec.updated_at = new Date().toISOString();
      } else {
        this.data.user_meal_plans.push({
          id: this.data.user_meal_plans.length + 1,
          user_id: Number(userId),
          plan_json: typeof plan_json === 'object' ? JSON.stringify(plan_json) : plan_json,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // User Workout Plans Queries
    if (cleanSql.includes('select * from user_workout_plans where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_workout_plans) this.data.user_workout_plans = [];
      const found = this.data.user_workout_plans.filter((w) => w.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_workout_plans')) {
      const [userId, plan_json] = params;
      if (!this.data.user_workout_plans) this.data.user_workout_plans = [];
      const newPlan = {
        id: this.data.user_workout_plans.length + 1,
        user_id: Number(userId),
        plan_json: typeof plan_json === 'object' ? JSON.stringify(plan_json) : plan_json,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.data.user_workout_plans.push(newPlan);
      this.saveStore();
      return [{ insertId: newPlan.id }];
    }

    if (cleanSql.includes('update user_workout_plans set plan_json')) {
      const [plan_json, userId] = params;
      if (!this.data.user_workout_plans) this.data.user_workout_plans = [];
      let rec = this.data.user_workout_plans.find((w) => w.user_id === Number(userId));
      if (rec) {
        rec.plan_json = typeof plan_json === 'object' ? JSON.stringify(plan_json) : plan_json;
        rec.updated_at = new Date().toISOString();
      } else {
        this.data.user_workout_plans.push({
          id: this.data.user_workout_plans.length + 1,
          user_id: Number(userId),
          plan_json: typeof plan_json === 'object' ? JSON.stringify(plan_json) : plan_json,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // Notification Settings Queries
    if (cleanSql.includes('select * from notification_settings where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.notification_settings) this.data.notification_settings = [];
      const found = this.data.notification_settings.filter((s) => s.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into notification_settings')) {
      const [userId, master_enabled, meal_reminders, workout_reminders, water_reminders, funny_motivation, qStart, qEnd] = params;
      if (!this.data.notification_settings) this.data.notification_settings = [];
      const existingIdx = this.data.notification_settings.findIndex((s) => s.user_id === Number(userId));
      const newSettings = {
        id: existingIdx >= 0 ? this.data.notification_settings[existingIdx].id : this.data.notification_settings.length + 1,
        user_id: Number(userId),
        master_enabled: Number(master_enabled ?? 1),
        meal_reminders: Number(meal_reminders ?? 1),
        workout_reminders: Number(workout_reminders ?? 1),
        water_reminders: Number(water_reminders ?? 1),
        funny_motivation: Number(funny_motivation ?? 1),
        motivation: Number(funny_motivation ?? 1),
        achievements: 1,
        quiet_hours_start: qStart || '02:00',
        quiet_hours_end: qEnd || '04:00',
        updated_at: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        this.data.notification_settings[existingIdx] = newSettings;
      } else {
        this.data.notification_settings.push(newSettings);
      }
      this.data.notification_preferences = this.data.notification_settings;
      this.saveStore();
      return [{ insertId: newSettings.id }];
    }

    if (cleanSql.includes('update notification_settings set')) {
      const userId = Number(params[params.length - 1]);
      if (!this.data.notification_settings) this.data.notification_settings = [];
      let rec = this.data.notification_settings.find((s) => s.user_id === Number(userId));
      if (rec) {
        rec.master_enabled = Number(params[0] ?? rec.master_enabled);
        rec.meal_reminders = Number(params[1] ?? rec.meal_reminders);
        rec.workout_reminders = Number(params[2] ?? rec.workout_reminders);
        rec.water_reminders = Number(params[3] ?? rec.water_reminders);
        rec.funny_motivation = Number(params[4] ?? rec.funny_motivation);
        rec.motivation = Number(params[4] ?? rec.motivation);
        if (params[5] !== undefined) rec.quiet_hours_start = String(params[5]);
        if (params[6] !== undefined) rec.quiet_hours_end = String(params[6]);
        rec.updated_at = new Date().toISOString();
        this.saveStore();
      }
      return [{ affectedRows: rec ? 1 : 0 }];
    }

    // Notification History Queries
    if (cleanSql.includes('select notification_id from notification_history where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.notification_history) this.data.notification_history = [];
      const found = this.data.notification_history.filter((h) => h.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into notification_history')) {
      const [userId, notification_id] = params;
      if (!this.data.notification_history) this.data.notification_history = [];
      const newHistory = {
        id: this.data.notification_history.length + 1,
        user_id: Number(userId),
        notification_id,
        read_at: new Date().toISOString(),
      };
      this.data.notification_history.push(newHistory);
      this.saveStore();
      return [{ insertId: newHistory.id }];
    }

    // User Behavior Events Queries
    if (cleanSql.includes('select * from user_behavior_events where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_behavior_events) this.data.user_behavior_events = [];
      const found = this.data.user_behavior_events.filter((e) => e.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_behavior_events')) {
      const [userId, event_type, event_value, context, log_date] = params;
      if (!this.data.user_behavior_events) this.data.user_behavior_events = [];
      const newEvt = {
        id: this.data.user_behavior_events.length + 1,
        user_id: Number(userId),
        event_type,
        event_value,
        context,
        log_date,
        created_at: new Date().toISOString(),
      };
      this.data.user_behavior_events.push(newEvt);
      this.saveStore();
      return [{ insertId: newEvt.id }];
    }

    // Recommendation Feedback Queries
    if (cleanSql.includes('select * from recommendation_feedback where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.recommendation_feedback) this.data.recommendation_feedback = [];
      const found = this.data.recommendation_feedback.filter((f) => f.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into recommendation_feedback')) {
      const [userId, item_title, category, feedback, log_date] = params;
      if (!this.data.recommendation_feedback) this.data.recommendation_feedback = [];
      const newFb = {
        id: this.data.recommendation_feedback.length + 1,
        user_id: Number(userId),
        item_title,
        category,
        feedback,
        log_date,
        created_at: new Date().toISOString(),
      };
      this.data.recommendation_feedback.push(newFb);
      this.saveStore();
      return [{ insertId: newFb.id }];
    }

    // Chat History Clearing & Fetching & Inserting
    if (cleanSql.includes('select') && cleanSql.includes('from chat_history where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.chat_history) this.data.chat_history = [];
      const found = this.data.chat_history.filter((c) => c.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into chat_history')) {
      const [userId, sender, message] = params;
      if (!this.data.chat_history) this.data.chat_history = [];
      const newMsg = {
        id: this.data.chat_history.length + 1,
        user_id: Number(userId),
        sender,
        message,
        created_at: new Date().toISOString(),
      };
      this.data.chat_history.push(newMsg);
      this.saveStore();
      return [{ insertId: newMsg.id }];
    }

    if (cleanSql.includes('delete from chat_history where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.chat_history) this.data.chat_history = [];
      this.data.chat_history = this.data.chat_history.filter((c) => c.user_id !== userId);
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // User Custom Foods Queries
    if (cleanSql.includes('select * from user_foods where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_foods) this.data.user_foods = [];
      const found = this.data.user_foods.filter((f) => f.user_id === userId);
      return [found];
    }

    // User Meal Plans Queries
    if (cleanSql.includes('select * from user_meal_plans where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      const found = this.data.user_meal_plans.filter((p) => p.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_meal_plans')) {
      const [user_id, plan_json] = params;
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      const newPlan = {
        id: this.data.user_meal_plans.length + 1,
        user_id: Number(user_id),
        plan_json,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.data.user_meal_plans.push(newPlan);
      this.saveStore();
      return [{ insertId: newPlan.id }];
    }

    if (cleanSql.includes('update user_meal_plans set plan_json')) {
      const [plan_json, user_id] = params;
      if (!this.data.user_meal_plans) this.data.user_meal_plans = [];
      let item = this.data.user_meal_plans.find((p) => p.user_id === Number(user_id));
      if (item) {
        item.plan_json = plan_json;
        item.updated_at = new Date().toISOString();
      } else {
        this.data.user_meal_plans.push({
          id: this.data.user_meal_plans.length + 1,
          user_id: Number(user_id),
          plan_json,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('insert into user_foods')) {
      const [user_id, food_name, serving_size, calories, protein, carbs, fat, fiber, notes] = params;
      if (!this.data.user_foods) this.data.user_foods = [];
      const newFood = {
        id: this.data.user_foods.length + 1,
        user_id: Number(user_id),
        food_name,
        serving_size,
        calories: Number(calories || 0),
        protein: Number(protein || 0),
        carbs: Number(carbs || 0),
        fat: Number(fat || 0),
        fiber: Number(fiber || 0),
        notes: notes || '',
        created_at: new Date().toISOString(),
      };
      this.data.user_foods.push(newFood);
      this.saveStore();
      return [{ insertId: newFood.id }];
    }

    if (cleanSql.includes('update user_foods set')) {
      const [food_name, serving_size, calories, protein, carbs, fat, fiber, notes, id, user_id] = params;
      if (!this.data.user_foods) this.data.user_foods = [];
      let item = this.data.user_foods.find((f) => f.id === Number(id) && f.user_id === Number(user_id));
      if (item) {
        item.food_name = food_name;
        item.serving_size = serving_size;
        item.calories = Number(calories || 0);
        item.protein = Number(protein || 0);
        item.carbs = Number(carbs || 0);
        item.fat = Number(fat || 0);
        item.fiber = Number(fiber || 0);
        item.notes = notes || '';
        item.updated_at = new Date().toISOString();
        this.saveStore();
      }
      return [{ affectedRows: item ? 1 : 0 }];
    }

    if (cleanSql.includes('delete from user_foods where id = ?')) {
      const [id, user_id] = params;
      if (!this.data.user_foods) this.data.user_foods = [];
      this.data.user_foods = this.data.user_foods.filter((f) => !(f.id === Number(id) && f.user_id === Number(user_id)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // User Personal Memories Queries
    if (cleanSql.includes('select * from user_personal_memories where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_personal_memories) this.data.user_personal_memories = [];
      const found = this.data.user_personal_memories.filter((m) => m.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into user_personal_memories')) {
      const [userId, category, memory_key, memory_value, confidence, evidence_count] = params;
      if (!this.data.user_personal_memories) this.data.user_personal_memories = [];
      
      // Check existing
      let existing = this.data.user_personal_memories.find((m) => m.user_id === Number(userId) && m.category === category && m.memory_key === memory_key);
      if (existing) {
        existing.memory_value = memory_value;
        existing.confidence = confidence || existing.confidence;
        existing.evidence_count = (existing.evidence_count || 1) + 1;
        existing.updated_at = new Date().toISOString();
        this.saveStore();
        return [{ insertId: existing.id, affectedRows: 1 }];
      }

      const newMem = {
        id: this.data.user_personal_memories.length + 1,
        user_id: Number(userId),
        category,
        memory_key,
        memory_value,
        confidence: confidence || 'medium',
        evidence_count: Number(evidence_count || 1),
        updated_at: new Date().toISOString(),
      };
      this.data.user_personal_memories.push(newMem);
      this.saveStore();
      return [{ insertId: newMem.id }];
    }

    if (cleanSql.includes('delete from user_personal_memories where id = ?')) {
      const [id, userId] = params;
      if (!this.data.user_personal_memories) this.data.user_personal_memories = [];
      this.data.user_personal_memories = this.data.user_personal_memories.filter((m) => !(m.id === Number(id) && m.user_id === Number(userId)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('delete from user_personal_memories where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.user_personal_memories) this.data.user_personal_memories = [];
      this.data.user_personal_memories = this.data.user_personal_memories.filter((m) => m.user_id !== userId);
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    // 4. Insert Water Log
    if (cleanSql.includes('insert into water_logs')) {
      const [user_id, amount_ml, log_date] = params;
      const newLog = {
        id: this.data.water_logs.length + 1,
        user_id: Number(user_id),
        amount_ml: Number(amount_ml),
        log_date: log_date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
      };
      this.data.water_logs.push(newLog);
      this.saveStore();
      return [{ insertId: newLog.id }];
    }

    // 5. Insert Meal Log
    if (cleanSql.includes('insert into meal_logs')) {
      let newLog = {
        id: this.data.meal_logs.length + 1,
        created_at: new Date().toISOString(),
        log_date: new Date().toISOString().split('T')[0],
      };

      const colMatch = sql.match(/insert\s+into\s+meal_logs\s*\(([^)]+)\)/i);
      if (colMatch && colMatch[1]) {
        const cols = colMatch[1].split(',').map((c) => c.trim().toLowerCase());
        cols.forEach((col, idx) => {
          newLog[col] = params[idx];
        });
      } else {
        const [user_id, meal_name, calories, protein_g, carbs_g, fat_g, meal_time, notes, log_date] = params;
        newLog.user_id = Number(user_id);
        newLog.meal_name = meal_name;
        newLog.calories = Number(calories || 0);
        newLog.protein_g = Number(protein_g || 0);
        newLog.carbs_g = Number(carbs_g || 0);
        newLog.fat_g = Number(fat_g || 0);
        newLog.meal_time = meal_time;
        newLog.notes = notes;
        newLog.log_date = log_date || new Date().toISOString().split('T')[0];
      }

      newLog.user_id = Number(newLog.user_id || 1);
      newLog.calories = Number(newLog.calories || 0);
      newLog.protein_g = Number(newLog.protein_g || newLog.protein || 0);
      newLog.carbs_g = Number(newLog.carbs_g || newLog.carbs || 0);
      newLog.fat_g = Number(newLog.fat_g || newLog.fat || 0);
      newLog.fiber_g = Number(newLog.fiber_g || newLog.fiber || 0);

      this.data.meal_logs.push(newLog);
      this.saveStore();
      return [{ insertId: newLog.id }];
    }

    // 6. Insert Workout Log
    if (cleanSql.includes('insert into workout_logs')) {
      const [user_id, workout_name, workout_type, duration_mins, calories_burned, notes, log_date, exercises_completed, exercise_details] = params;
      const newLog = {
        id: (this.data.workout_logs || []).length + 1,
        user_id: Number(user_id),
        workout_name: workout_name || 'Workout Session',
        workout_type: workout_type || 'General',
        duration_mins: Number(duration_mins || 0),
        calories_burned: Number(calories_burned || 0),
        notes: notes || '',
        log_date: log_date || new Date().toISOString().split('T')[0],
        exercises_completed: Number(exercises_completed || 0),
        exercise_details: typeof exercise_details === 'string' ? exercise_details : JSON.stringify(exercise_details || []),
        completed: 1,
        created_at: new Date().toISOString(),
      };
      if (!this.data.workout_logs) this.data.workout_logs = [];
      this.data.workout_logs.push(newLog);
      this.saveStore();
      return [{ insertId: newLog.id }];
    }

    if (cleanSql.includes('insert into workout_exercise_logs')) {
      const [user_id, exercise_name, muscle, set_num, reps, weight_kg, notes, log_date] = params;
      if (!this.data.workout_exercise_logs) this.data.workout_exercise_logs = [];
      const newLog = {
        id: this.data.workout_exercise_logs.length + 1,
        user_id: Number(user_id),
        exercise_name,
        muscle: muscle || 'General',
        set_num: Number(set_num || 1),
        reps: Number(reps || 10),
        weight_kg: Number(weight_kg || 0),
        notes: notes || '',
        log_date: log_date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
      };
      this.data.workout_exercise_logs.push(newLog);
      this.saveStore();
      return [{ insertId: newLog.id }];
    }

    // 7. Insert Sleep Log
    if (cleanSql.includes('insert into sleep_logs')) {
      const [user_id, bed_time, wake_time, sleep_hours, log_date] = params;
      const newLog = {
        id: this.data.sleep_logs.length + 1,
        user_id: Number(user_id),
        bed_time,
        wake_time,
        sleep_hours: Number(sleep_hours || 0),
        log_date: log_date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
      };
      this.data.sleep_logs.push(newLog);
      this.saveStore();
      return [{ insertId: newLog.id }];
    }

    // 8. Insert Step Log
    if (cleanSql.includes('insert into step_logs')) {
      const [user_id, step_count, log_date] = params;
      const newLog = {
        id: this.data.step_logs.length + 1,
        user_id: Number(user_id),
        step_count: Number(step_count || 0),
        log_date: log_date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
      };
      this.data.step_logs.push(newLog);
      this.saveStore();
      return [{ insertId: newLog.id }];
    }

    // 8.5. Insert Weight Log
    if (cleanSql.includes('insert into weight_logs')) {
      if (!this.data.weight_logs) this.data.weight_logs = [];
      const [user_id, weight_kg, log_date] = params;
      const newLog = {
        id: this.data.weight_logs.length + 1,
        user_id: Number(user_id),
        weight_kg: Number(weight_kg || 0),
        log_date: log_date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
      };
      this.data.weight_logs.push(newLog);
      this.saveStore();
      return [{ insertId: newLog.id }];
    }

    // 8.6. Insert User Achievement
    if (cleanSql.includes('user_achievements') && (cleanSql.includes('insert') || cleanSql.includes('replace'))) {
      if (!this.data.user_achievements) this.data.user_achievements = [];
      const [user_id, achievement_key] = params;
      const exists = this.data.user_achievements.find(
        (a) => a.user_id === Number(user_id) && a.achievement_key === achievement_key
      );
      if (!exists) {
        this.data.user_achievements.push({
          id: this.data.user_achievements.length + 1,
          user_id: Number(user_id),
          achievement_key,
          unlocked_at: new Date().toISOString(),
        });
        this.saveStore();
      }
      return [{ affectedRows: 1 }];
    }

    // 8.7. Select User Achievements
    if (cleanSql.includes('select achievement_key, unlocked_at from user_achievements')) {
      const userId = Number(params[0]);
      if (!this.data.user_achievements) this.data.user_achievements = [];
      const found = this.data.user_achievements.filter((a) => a.user_id === userId);
      return [found];
    }

    // 8.75. User Food Preferences Handlers
    if (cleanSql.includes('user_food_preferences') && (cleanSql.includes('insert') || cleanSql.includes('replace'))) {
      if (!this.data.user_food_preferences) this.data.user_food_preferences = [];
      const [user_id, food_name, preference] = params;
      const uid = Number(user_id);
      const existingIdx = this.data.user_food_preferences.findIndex(
        (p) => p.user_id === uid && p.food_name.toLowerCase() === String(food_name).toLowerCase()
      );
      if (existingIdx >= 0) {
        this.data.user_food_preferences[existingIdx].preference = preference;
        this.data.user_food_preferences[existingIdx].updated_at = new Date().toISOString();
      } else {
        this.data.user_food_preferences.push({
          id: this.data.user_food_preferences.length + 1,
          user_id: uid,
          food_name: String(food_name).trim(),
          preference: String(preference).trim(),
          created_at: new Date().toISOString(),
        });
      }
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('select * from user_food_preferences')) {
      const userId = Number(params[0]);
      if (!this.data.user_food_preferences) this.data.user_food_preferences = [];
      const userPrefs = this.data.user_food_preferences.filter((p) => p.user_id === userId);
      return [userPrefs];
    }

    // 8.78. User Weekly Meal Plans Handlers
    if (cleanSql.includes('user_weekly_meal_plans') && (cleanSql.includes('insert') || cleanSql.includes('update') || cleanSql.includes('replace'))) {
      if (!this.data.user_weekly_meal_plans) this.data.user_weekly_meal_plans = [];
      const userId = Number(params[0] || params[1] || 1);
      const weekly_json = params[1] || params[0];
      const existingIdx = this.data.user_weekly_meal_plans.findIndex((p) => p.user_id === userId);
      if (existingIdx >= 0) {
        this.data.user_weekly_meal_plans[existingIdx].weekly_json = weekly_json;
        this.data.user_weekly_meal_plans[existingIdx].updated_at = new Date().toISOString();
      } else {
        this.data.user_weekly_meal_plans.push({
          id: this.data.user_weekly_meal_plans.length + 1,
          user_id: userId,
          weekly_json,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('select * from user_weekly_meal_plans')) {
      const userId = Number(params[0]);
      if (!this.data.user_weekly_meal_plans) this.data.user_weekly_meal_plans = [];
      const found = this.data.user_weekly_meal_plans.filter((p) => p.user_id === userId);
      return [found];
    }

    // 8.80. Habits & Habit Logs Handlers
    if (cleanSql.includes('insert into habits')) {
      if (!this.data.habits) this.data.habits = [];
      const [user_id, name, description, category, frequency, target, unit, reminder_time, linked_system] = params;
      const newHabit = {
        id: this.data.habits.length + 1,
        user_id: Number(user_id),
        name: String(name),
        description: String(description || ''),
        category: String(category || 'Custom'),
        frequency: String(frequency || 'daily'),
        target: Number(target || 1),
        unit: String(unit || ''),
        reminder_time: String(reminder_time || ''),
        is_active: 1,
        is_paused: 0,
        linked_system: String(linked_system || 'manual'),
        created_at: new Date().toISOString(),
      };
      this.data.habits.push(newHabit);
      this.saveStore();
      return [{ affectedRows: 1, insertId: newHabit.id }];
    }

    if (cleanSql.includes('update habits set')) {
      if (!this.data.habits) this.data.habits = [];
      if (cleanSql.includes('is_paused = ?')) {
        const [is_paused, id, user_id] = params;
        const item = this.data.habits.find((h) => h.id === Number(id) && h.user_id === Number(user_id));
        if (item) item.is_paused = Number(is_paused);
      } else if (cleanSql.includes('is_active = 0')) {
        const [id, user_id] = params;
        const item = this.data.habits.find((h) => h.id === Number(id) && h.user_id === Number(user_id));
        if (item) item.is_active = 0;
      } else {
        const [name, description, target, reminder_time, id, user_id] = params;
        const item = this.data.habits.find((h) => h.id === Number(id) && h.user_id === Number(user_id));
        if (item) {
          item.name = name;
          item.description = description;
          item.target = Number(target);
          item.reminder_time = reminder_time;
        }
      }
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('select * from habits where user_id')) {
      const userId = Number(params[0]);
      if (!this.data.habits) this.data.habits = [];
      const found = this.data.habits.filter((h) => h.user_id === userId && h.is_active === 1);
      return [found];
    }

    if (cleanSql.includes('insert into habit_logs')) {
      if (!this.data.habit_logs) this.data.habit_logs = [];
      const [habit_id, user_id, log_date, progress, completed] = params;
      const newLog = {
        id: this.data.habit_logs.length + 1,
        habit_id: Number(habit_id),
        user_id: Number(user_id),
        log_date: String(log_date),
        progress: Number(progress),
        completed: Number(completed),
        created_at: new Date().toISOString(),
      };
      this.data.habit_logs.push(newLog);
      this.saveStore();
      return [{ affectedRows: 1, insertId: newLog.id }];
    }

    if (cleanSql.includes('update habit_logs set')) {
      if (!this.data.habit_logs) this.data.habit_logs = [];
      const [progress, completed, id] = params;
      const item = this.data.habit_logs.find((l) => l.id === Number(id));
      if (item) {
        item.progress = Number(progress);
        item.completed = Number(completed);
      }
      this.saveStore();
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('from habit_logs')) {
      if (!this.data.habit_logs) this.data.habit_logs = [];
      let found = [...this.data.habit_logs];
      if (cleanSql.includes('habit_id = ?')) {
        const habitId = Number(params[0]);
        found = found.filter((l) => l.habit_id === habitId);
      }
      if (cleanSql.includes('user_id = ?')) {
        const userId = Number(cleanSql.includes('habit_id = ?') ? params[1] : params[0]);
        found = found.filter((l) => l.user_id === userId);
      }
      if (cleanSql.includes('log_date = ?')) {
        const dateStr = params[params.length - 1];
        if (typeof dateStr === 'string' && dateStr.includes('-')) {
          found = found.filter((l) => l.log_date === dateStr);
        }
      }
      return [found];
    }

    // 8.8. Select Count & Sum Queries
    if (cleanSql.includes('select full_name, weight_kg from users')) {
      const userId = Number(params[0]);
      const u = (this.data.users || []).find((user) => user.id === userId);
      return [[u || {}]];
    }
    if (cleanSql.includes('select sum(duration_mins) as dur from workout_logs')) {
      const userId = Number(params[0]);
      const dateStr = params[1];
      const sum = (this.data.workout_logs || [])
        .filter((w) => w.user_id === userId && (!dateStr || String(w.log_date).startsWith(String(dateStr))))
        .reduce((acc, curr) => acc + Number(curr.duration_mins || 0), 0);
      return [[{ dur: sum }]];
    }
    if (cleanSql.includes('count(*) as count from workout_logs')) {
      const userId = Number(params[0]);
      const dateStr = params[1];
      const found = (this.data.workout_logs || []).filter((w) => w.user_id === userId && (!dateStr || w.log_date === dateStr));
      const count = found.length;
      return [[{ count }]];
    }
    if (cleanSql.includes('count(*) as count from water_logs')) {
      const userId = Number(params[0]);
      const dateStr = params[1];
      const count = (this.data.water_logs || []).filter((w) => w.user_id === userId && (!dateStr || w.log_date === dateStr)).length;
      return [[{ count }]];
    }
    if (cleanSql.includes('count(*) as count from meal_logs') || cleanSql.includes('from meal_logs where user_id')) {
      const userId = Number(params[0]);
      const dateStr = params[1];
      const found = (this.data.meal_logs || []).filter((m) => m.user_id === userId && (!dateStr || m.log_date === dateStr));
      const count = found.length;
      const total_cal = found.reduce((acc, curr) => acc + Number(curr.calories || 0), 0);
      return [[{ count, total_cal }]];
    }
    if (cleanSql.includes('count(*) as count from weight_logs')) {
      const userId = Number(params[0]);
      const count = (this.data.weight_logs || []).filter((w) => w.user_id === userId).length;
      return [[{ count }]];
    }
    if (cleanSql.includes('count(*) as count from sleep_logs')) {
      const userId = Number(params[0]);
      const count = (this.data.sleep_logs || []).filter((s) => s.user_id === userId).length;
      return [[{ count }]];
    }
    if (cleanSql.includes('select weight_kg, log_date from weight_logs')) {
      const userId = Number(params[0]);
      const found = (this.data.weight_logs || []).filter((w) => w.user_id === userId);
      return [found];
    }

    // 8.9. UPDATE Queries
    if (cleanSql.includes('update water_logs set amount_ml')) {
      const [amount_ml, id, user_id] = params;
      const item = (this.data.water_logs || []).find((w) => w.id === Number(id) && w.user_id === Number(user_id));
      if (item) item.amount_ml = Number(amount_ml);
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }
    if (cleanSql.includes('update meal_logs set meal_name')) {
      const [meal_name, calories, protein_g, carbs_g, fat_g, meal_time, notes, id, user_id] = params;
      const item = (this.data.meal_logs || []).find((m) => m.id === Number(id) && m.user_id === Number(user_id));
      if (item) {
        item.meal_name = meal_name;
        item.calories = Number(calories || 0);
        item.protein_g = Number(protein_g || 0);
        item.carbs_g = Number(carbs_g || 0);
        item.fat_g = Number(fat_g || 0);
        item.meal_time = meal_time;
        item.notes = notes;
      }
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }
    if (cleanSql.includes('update workout_logs set workout_name')) {
      const [workout_name, workout_type, duration_mins, calories_burned, notes, id, user_id] = params;
      const item = (this.data.workout_logs || []).find((w) => w.id === Number(id) && w.user_id === Number(user_id));
      if (item) {
        item.workout_name = workout_name;
        item.workout_type = workout_type;
        item.duration_mins = Number(duration_mins || 0);
        item.calories_burned = Number(calories_burned || 0);
        item.notes = notes;
      }
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }
    if (cleanSql.includes('update sleep_logs set bed_time')) {
      const [bed_time, wake_time, sleep_hours, id, user_id] = params;
      const item = (this.data.sleep_logs || []).find((s) => s.id === Number(id) && s.user_id === Number(user_id));
      if (item) {
        item.bed_time = bed_time;
        item.wake_time = wake_time;
        item.sleep_hours = Number(sleep_hours || 0);
      }
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }
    if (cleanSql.includes('update step_logs set step_count')) {
      const [step_count, id, user_id] = params;
      const item = (this.data.step_logs || []).find((s) => s.id === Number(id) && s.user_id === Number(user_id));
      if (item) item.step_count = Number(step_count || 0);
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }
    if (cleanSql.includes('update weight_logs set weight_kg')) {
      const [weight_kg, id, user_id] = params;
      const item = (this.data.weight_logs || []).find((w) => w.id === Number(id) && w.user_id === Number(user_id));
      if (item) item.weight_kg = Number(weight_kg || 0);
      this.saveStore();
      return [{ affectedRows: item ? 1 : 0 }];
    }

    // 8.10. DELETE Queries
    if (cleanSql.includes('delete from water_logs where id')) {
      const [id, user_id] = params;
      this.data.water_logs = (this.data.water_logs || []).filter((w) => !(w.id === Number(id) && w.user_id === Number(user_id)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }
    if (cleanSql.includes('delete from meal_logs where id')) {
      const [id, user_id] = params;
      this.data.meal_logs = (this.data.meal_logs || []).filter((m) => !(m.id === Number(id) && m.user_id === Number(user_id)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }
    if (cleanSql.includes('delete from workout_logs where id')) {
      const [id, user_id] = params;
      this.data.workout_logs = (this.data.workout_logs || []).filter((w) => !(w.id === Number(id) && w.user_id === Number(user_id)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }
    if (cleanSql.includes('delete from sleep_logs where id')) {
      const [id, user_id] = params;
      this.data.sleep_logs = (this.data.sleep_logs || []).filter((s) => !(s.id === Number(id) && s.user_id === Number(user_id)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }
    if (cleanSql.includes('delete from step_logs where id')) {
      const [id, user_id] = params;
      this.data.step_logs = (this.data.step_logs || []).filter((s) => !(s.id === Number(id) && s.user_id === Number(user_id)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }
    if (cleanSql.includes('delete from weight_logs where id')) {
      const [id, user_id] = params;
      this.data.weight_logs = (this.data.weight_logs || []).filter((w) => !(w.id === Number(id) && w.user_id === Number(user_id)));
      this.saveStore();
      return [{ affectedRows: 1 }];
    }
    // 9. Fetch Daily Water total
    if (cleanSql.includes('sum(amount_ml) as total_water')) {
      const userId = Number(params[0]);
      const date = params[1];
      const sum = (this.data.water_logs || [])
        .filter((w) => w.user_id === userId && (date ? w.log_date === date : true))
        .reduce((acc, curr) => acc + curr.amount_ml, 0);
      return [[{ total_water: sum }]];
    }

    // 10. Fetch Daily Meal totals
    if (cleanSql.includes('sum(calories) as total_calories') || cleanSql.includes('sum(calories) as total_cal')) {
      const userId = Number(params[0]);
      const date = params[1];
      const filtered = (this.data.meal_logs || []).filter((m) => m.user_id === userId && (date ? m.log_date === date : true));
      const calories = filtered.reduce((a, c) => a + c.calories, 0);
      const protein = filtered.reduce((a, c) => a + c.protein_g, 0);
      const carbs = filtered.reduce((a, c) => a + c.carbs_g, 0);
      const fat = filtered.reduce((a, c) => a + c.fat_g, 0);
      return [[{ total_calories: calories, total_protein: protein, total_carbs: carbs, total_fat: fat }]];
    }

    // 11. Fetch Daily Workout totals
    if (cleanSql.includes('sum(duration_mins) as total_duration')) {
      const userId = Number(params[0]);
      const date = params[1];
      const filtered = (this.data.workout_logs || []).filter((w) => w.user_id === userId && (date ? w.log_date === date : true));
      const duration = filtered.reduce((a, c) => a + c.duration_mins, 0);
      const calories = filtered.reduce((a, c) => a + c.calories_burned, 0);
      return [[{ total_duration: duration, total_calories: calories }]];
    }

    // 12. Fetch Daily Sleep totals
    if (cleanSql.includes('sum(sleep_hours) as total_sleep')) {
      const userId = Number(params[0]);
      const date = params[1];
      const sum = (this.data.sleep_logs || [])
        .filter((s) => s.user_id === userId && (date ? s.log_date === date : true))
        .reduce((a, c) => a + c.sleep_hours, 0);
      return [[{ total_sleep: sum }]];
    }

    // 13. Fetch Daily Step totals
    if (cleanSql.includes('max(step_count) as total_steps') || cleanSql.includes('sum(step_count) as total_steps')) {
      const userId = Number(params[0]);
      const date = params[1];
      const filtered = date
        ? (this.data.step_logs || []).filter((s) => s.user_id === userId && s.log_date === date)
        : (this.data.step_logs || []).filter((s) => s.user_id === userId);
      const sum = filtered.reduce((a, c) => a + c.step_count, 0);
      return [[{ total_steps: sum }]];
    }

    if (cleanSql.includes('completed_days from workout_logs')) {
      const userId = Number(params[0]);
      const logs = (this.data.workout_logs || []).filter((w) => w.user_id === userId);
      const uniqueDays = new Set(logs.map((l) => l.log_date)).size;
      return [[{ completed_days: uniqueDays }]];
    }

    if (cleanSql.includes('avg(daily_cal) as avg_cal')) {
      const userId = Number(params[0]);
      const filtered = (this.data.meal_logs || []).filter((m) => m.user_id === userId);
      const uniqueDays = Math.max(1, new Set(filtered.map((m) => m.log_date)).size);
      const avgCal = filtered.length > 0 ? Math.round(filtered.reduce((a, c) => a + c.calories, 0) / uniqueDays) : 0;
      const avgPro = filtered.length > 0 ? Math.round(filtered.reduce((a, c) => a + c.protein_g, 0) / uniqueDays) : 0;
      return [[{ avg_cal: avgCal, avg_pro: avgPro }]];
    }

    if (cleanSql.includes('avg(daily_water) as avg_water')) {
      const userId = Number(params[0]);
      const filtered = (this.data.water_logs || []).filter((w) => w.user_id === userId);
      const uniqueDays = Math.max(1, new Set(filtered.map((w) => w.log_date)).size);
      const avgWater = filtered.length > 0 ? Math.round(filtered.reduce((a, c) => a + c.amount_ml, 0) / uniqueDays) : 0;
      return [[{ avg_water: avgWater }]];
    }

    if (cleanSql.includes('avg(sleep_hours) as avg_sleep')) {
      const userId = Number(params[0]);
      const filtered = (this.data.sleep_logs || []).filter((s) => s.user_id === userId);
      const avgSleep = filtered.length > 0 ? filtered.reduce((a, c) => a + c.sleep_hours, 0) / filtered.length : 0;
      return [[{ avg_sleep: avgSleep }]];
    }

    // 14. Raw Table Select Queries
    if (cleanSql.includes('from water_logs where user_id')) {
      const [user_id, date] = params;
      const found = (this.data.water_logs || []).filter((w) => w.user_id === Number(user_id) && (date ? w.log_date === date : true));
      return [found];
    }
    if (cleanSql.includes('from meal_logs') && cleanSql.includes('group by log_date')) {
      const userId = Number(params[0]);
      const userMeals = (this.data.meal_logs || []).filter((m) => m.user_id === userId);
      const groupedMap = {};
      userMeals.forEach((m) => {
        const dStr = m.log_date || m.created_at?.split('T')[0] || new Date().toISOString().split('T')[0];
        if (!groupedMap[dStr]) {
          groupedMap[dStr] = { log_date: dStr, total_cal: 0, total_pro: 0, total_carbs: 0, total_fat: 0, total_fib: 0 };
        }
        groupedMap[dStr].total_cal += Number(m.calories || 0);
        groupedMap[dStr].total_pro += Number(m.protein_g || 0);
        groupedMap[dStr].total_carbs += Number(m.carbs_g || 0);
        groupedMap[dStr].total_fat += Number(m.fat_g || 0);
        groupedMap[dStr].total_fib += Number(m.fiber_g || 0);
      });
      const resultList = Object.values(groupedMap).sort((a, b) => a.log_date.localeCompare(b.log_date));
      return [resultList];
    }

    if (cleanSql.includes('from meal_logs where user_id')) {
      const user_id = Number(params[0]);
      let found = (this.data.meal_logs || []).filter((m) => m.user_id === user_id);
      if (cleanSql.includes('meal_name')) {
        const meal_name = params[1];
        found = found.filter((m) => m.meal_name === meal_name);
      }
      if (cleanSql.includes('log_date = ?')) {
        const date = params[1] || params[params.length - 1];
        if (typeof date === 'string' && date.includes('-')) {
          found = found.filter((m) => m.log_date === date);
        }
      }
      if (cleanSql.includes('order by id desc') || cleanSql.includes('order by created_at desc')) {
        found = [...found].reverse();
      }
      return [found];
    }
    if (cleanSql.includes('from workout_logs where user_id')) {
      const user_id = Number(params[0]);
      let found = (this.data.workout_logs || []).filter((w) => w.user_id === user_id);
      if (cleanSql.includes('workout_name')) {
        const wName = params[1];
        if (wName) found = found.filter((w) => w.workout_name === wName);
      }
      if (cleanSql.includes('log_date')) {
        const date = params[params.length - 1];
        if (typeof date === 'string' && date.includes('-')) {
          found = found.filter((w) => w.log_date === date);
        }
      }
      if (cleanSql.includes('order by id desc') || cleanSql.includes('order by created_at desc') || cleanSql.includes('order by log_date desc')) {
        found = [...found].reverse();
      }
      return [found];
    }
    if (cleanSql.includes('from workout_exercise_logs where user_id') || cleanSql.includes('from workout_exercise_logs')) {
      const user_id = Number(params[0] || 1);
      let found = (this.data.workout_exercise_logs || []).filter((w) => w.user_id === user_id);
      if (cleanSql.includes('exercise_name')) {
        const exName = params[1];
        if (exName) found = found.filter((w) => w.exercise_name === exName);
      }
      if (cleanSql.includes('order by weight_kg desc')) {
        found = [...found].sort((a, b) => (b.weight_kg || 0) - (a.weight_kg || 0));
      } else if (cleanSql.includes('order by id desc') || cleanSql.includes('order by created_at desc')) {
        found = [...found].reverse();
      }
      return [found];
    }
    if (cleanSql.includes('from sleep_logs where user_id')) {
      const [user_id, date] = params;
      const found = (this.data.sleep_logs || []).filter((s) => s.user_id === Number(user_id) && (date ? s.log_date === date : true));
      return [found];
    }
    if (cleanSql.includes('from step_logs where user_id')) {
      const [user_id, date] = params;
      const found = (this.data.step_logs || []).filter((s) => s.user_id === Number(user_id) && (date ? s.log_date === date : true));
      return [found];
    }
    if (cleanSql.includes('from weight_logs where user_id')) {
      const [user_id, date, weight_kg] = params;
      let found = (this.data.weight_logs || []).filter((w) => w.user_id === Number(user_id));
      if (cleanSql.includes('log_date = ?') && date) {
        found = found.filter((w) => w.log_date === date);
      }
      if (cleanSql.includes('weight_kg = ?') && weight_kg !== undefined) {
        found = found.filter((w) => Number(w.weight_kg) === Number(weight_kg));
      }
      if (cleanSql.includes('order by id desc') || cleanSql.includes('order by log_date desc')) {
        found = [...found].reverse();
      }
      return [found];
    }

    // 15. Learning & Preference Fallback Handlers
    if (cleanSql.includes('insert into user_preferences')) {
      const [user_id, preference_type, preference_key, preference_value, confidence, source] = params;
      if (!this.data.user_preferences) this.data.user_preferences = [];
      const existingIdx = this.data.user_preferences.findIndex(
        (p) => p.user_id === Number(user_id) && p.preference_type === preference_type && p.preference_key === preference_key
      );
      const rec = {
        id: existingIdx >= 0 ? this.data.user_preferences[existingIdx].id : this.data.user_preferences.length + 1,
        user_id: Number(user_id),
        preference_type,
        preference_key,
        preference_value: String(preference_value),
        confidence: Number(confidence) || 0.5,
        source: source || 'learned',
        updated_at: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        this.data.user_preferences[existingIdx] = rec;
      } else {
        this.data.user_preferences.push(rec);
      }
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('from user_preferences where user_id')) {
      const userId = Number(params[0]);
      let found = (this.data.user_preferences || []).filter((p) => p.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into learning_events') || cleanSql.includes('insert into user_behavior_events')) {
      const [user_id, event_type, event_data_or_val, context_or_date] = params;
      if (!this.data.learning_events) this.data.learning_events = [];
      const rec = {
        id: this.data.learning_events.length + 1,
        user_id: Number(user_id),
        event_type,
        event_data: typeof event_data_or_val === 'object' ? JSON.stringify(event_data_or_val) : String(event_data_or_val || ''),
        context: context_or_date,
        created_at: new Date().toISOString(),
      };
      this.data.learning_events.push(rec);
      if (!this.data.user_behavior_events) this.data.user_behavior_events = [];
      this.data.user_behavior_events.push(rec);
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('from learning_events where user_id') || cleanSql.includes('from user_behavior_events where user_id')) {
      const userId = Number(params[0]);
      let found = (this.data.learning_events || []).filter((e) => e.user_id === userId);
      if (cleanSql.includes('order by id desc') || cleanSql.includes('order by created_at desc')) {
        found = [...found].reverse();
      }
      return [found];
    }

    if (cleanSql.includes('insert into meal_feedback') || cleanSql.includes('insert into recommendation_feedback')) {
      const [user_id, meal_name_or_title, rating_or_cat, fb] = params;
      if (!this.data.meal_feedback) this.data.meal_feedback = [];
      const rec = {
        id: this.data.meal_feedback.length + 1,
        user_id: Number(user_id),
        meal_name: meal_name_or_title,
        rating: fb || rating_or_cat || 'liked',
        log_date: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
      };
      this.data.meal_feedback.push(rec);
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('from meal_feedback where user_id') || cleanSql.includes('from recommendation_feedback where user_id')) {
      const userId = Number(params[0]);
      let found = (this.data.meal_feedback || []).filter((f) => f.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('insert into workout_feedback')) {
      const [user_id, workout_name, rating] = params;
      if (!this.data.workout_feedback) this.data.workout_feedback = [];
      const rec = {
        id: this.data.workout_feedback.length + 1,
        user_id: Number(user_id),
        workout_name,
        rating,
        log_date: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
      };
      this.data.workout_feedback.push(rec);
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('from workout_feedback where user_id')) {
      const userId = Number(params[0]);
      let found = (this.data.workout_feedback || []).filter((f) => f.user_id === userId);
      return [found];
    }

    // 16. Notifications & Preferences Fallback Handlers
    if (cleanSql.includes('insert into notifications')) {
      const [user_id, type_val, title_val, msg_val, read_val] = params;
      if (!this.data.notifications) this.data.notifications = [];
      const rec = {
        id: this.data.notifications.length + 1,
        user_id: Number(user_id),
        type: type_val,
        title: title_val,
        message: msg_val,
        is_read: Number(read_val || 0),
        created_at: new Date().toISOString(),
      };
      this.data.notifications.push(rec);
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('from notifications where user_id')) {
      const userId = Number(params[0]);
      let found = (this.data.notifications || []).filter((n) => n.user_id === userId);
      return [found];
    }

    if (cleanSql.includes('update notifications set is_read = 1 where user_id')) {
      const userId = Number(params[0]);
      const notifId = params[1] ? Number(params[1]) : null;
      if (this.data.notifications) {
        this.data.notifications.forEach((n) => {
          if (n.user_id === userId && (!notifId || n.id === notifId)) {
            n.is_read = 1;
          }
        });
        this.saveStore();
      }
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('insert into notification_preferences') || cleanSql.includes('insert into notification_settings')) {
      const [user_id, master_en, m_rem, w_rem, wt_rem, mot, q_start, q_end] = params;
      if (!this.data.notification_preferences) this.data.notification_preferences = [];
      const existingIdx = this.data.notification_preferences.findIndex((p) => p.user_id === Number(user_id));
      const rec = {
        id: existingIdx >= 0 ? this.data.notification_preferences[existingIdx].id : this.data.notification_preferences.length + 1,
        user_id: Number(user_id),
        master_enabled: Number(master_en ?? 1),
        meal_reminders: Number(m_rem ?? 1),
        workout_reminders: Number(w_rem ?? 1),
        water_reminders: Number(wt_rem ?? 1),
        motivation: Number(mot ?? 1),
        achievements: 1,
        quiet_hours_start: q_start || '22:00',
        quiet_hours_end: q_end || '07:00',
        updated_at: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        this.data.notification_preferences[existingIdx] = rec;
      } else {
        this.data.notification_preferences.push(rec);
      }
      this.data.notification_settings = this.data.notification_preferences;
      this.saveStore();
      return [{ insertId: rec.id }];
    }

    if (cleanSql.includes('update notification_preferences') || cleanSql.includes('update notification_settings')) {
      const userId = Number(params[params.length - 1]);
      if (this.data.notification_preferences) {
        const p = this.data.notification_preferences.find((item) => item.user_id === userId);
        if (p) {
          if (params[0] !== undefined) p.master_enabled = Number(params[0]);
          if (params[1] !== undefined) p.meal_reminders = Number(params[1]);
          if (params[2] !== undefined) p.workout_reminders = Number(params[2]);
          if (params[3] !== undefined) p.water_reminders = Number(params[3]);
          if (params[4] !== undefined) p.motivation = Number(params[4]);
          if (params[5] !== undefined) p.quiet_hours_start = String(params[5]);
          if (params[6] !== undefined) p.quiet_hours_end = String(params[6]);
          p.updated_at = new Date().toISOString();
          this.saveStore();
        }
      }
      return [{ affectedRows: 1 }];
    }

    if (cleanSql.includes('from notification_preferences where user_id') || cleanSql.includes('from notification_settings where user_id')) {
      const userId = Number(params[0]);
      let found = (this.data.notification_preferences || []).filter((p) => p.user_id === userId);
      return [found];
    }

    return [[]];
  }
}

const fallbackDb = new LocalDbFallback();

let pool;
try {
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'habix_db',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
} catch (e) {
  console.warn('MySQL pool initialization warning, using fallback driver engine.');
}

export const executeQuery = async (sql, params = []) => {
  if (pool) {
    try {
      const [rows] = await pool.execute(sql, params);
      return rows;
    } catch (err) {
      if (err.code === 'ECONNREFUSED' || err.code === 'ER_BAD_DB_ERROR' || err.code === 'ENOTFOUND') {
        return fallbackDb.query(sql, params);
      }
      throw err;
    }
  } else {
    return fallbackDb.query(sql, params);
  }
};
